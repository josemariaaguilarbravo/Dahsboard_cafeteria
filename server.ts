import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Default Google Sheet ID for Cafetería Malaka if not specified in env
const SPREADSHEET_ID = process.env.SPREADSHEET_ID || "13pbuIfJ1y36tJAF7fU---z8y8duoLv-UNT-ri2fAmIc";

app.use(express.json());

// Helper function to parse GViz JSON format from Google Sheets
function parseGvizResponse(text: string) {
  // Extract JSON payload from wrapper: google.visualization.Query.setResponse({...})
  const startIdx = text.indexOf("{");
  const endIdx = text.lastIndexOf("}");
  if (startIdx === -1 || endIdx === -1) {
    throw new Error("Formato de respuesta de Google Sheets no es válido");
  }
  
  const jsonStr = text.slice(startIdx, endIdx + 1);
  const json = JSON.parse(jsonStr);
  const table = json.table;
  
  if (!table || !table.cols || !table.rows) {
    throw new Error("La tabla no contiene columnas o filas válidas");
  }

  // Extract column headers
  // Some columns may have empty labels, use id if label is empty
  const cols = table.cols.map((col: any, index: number) => {
    return {
      id: col.id || `col_${index}`,
      label: (col.label || col.id || `col_${index}`).trim()
    };
  });

  // Extract row values mapping with headers
  const rows = table.rows.map((row: any) => {
    const item: any = {};
    if (row && row.c) {
      row.c.forEach((cell: any, index: number) => {
        if (index < cols.length) {
          const key = cols[index].label;
          // cell.v is raw value, cell.f is formatted string representation (e.g. €4.50)
          if (cell) {
            item[key] = {
              v: cell.v !== undefined ? cell.v : null,
              f: cell.f !== undefined ? cell.f : (cell.v !== null ? String(cell.v) : "")
            };
          } else {
            item[key] = { v: null, f: "" };
          }
        }
      });
    }
    return item;
  });

  return { cols, rows };
}

// API endpoint to fetch parsed Google Sheets data
app.get("/api/data", async (req, res) => {
  try {
    const sheetId = req.query.spreadsheetId as string || SPREADSHEET_ID;
    const sheetName = req.query.sheet as string || ""; // optional sheet name filter
    const gid = req.query.gid as string || ""; // optional gid filter

    let url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json`;
    if (sheetName) {
      url += `&sheet=${encodeURIComponent(sheetName)}`;
    } else if (gid) {
      url += `&gid=${encodeURIComponent(gid)}`;
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Google Sheets responded with status ${response.status}`);
    }

    const text = await response.text();
    const parsed = parseGvizResponse(text);

    // Dynamic processing to extract clean objects for the client
    const cleanRows = parsed.rows.map((row: any) => {
      const cleanObj: any = {};
      Object.entries(row).forEach(([colLabel, cell]: [string, any]) => {
        // Normalize keys to lowercase, alphanumeric Spanish/English mappings
        const normKey = colLabel
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "") // remove accents
          .replace(/[^a-z0-9_]/g, "_")
          .replace(/_+/g, "_")
          .replace(/^_+|_+$/g, "");

        cleanObj[normKey] = cell.v;
        // Also keep formatted values for cells with formatted values (such as currency and date)
        if (cell.f && cell.f !== String(cell.v)) {
          cleanObj[`${normKey}_formatted`] = cell.f;
        }
      });
      return cleanObj;
    });

    res.json({
      success: true,
      columns: parsed.cols,
      rows: cleanRows,
      spreadsheetId: sheetId
    });
  } catch (error: any) {
    console.error("Error fetching Google Sheets data:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Error al obtener datos de Google Sheets"
    });
  }
});

// AI Chatbot endpoint utilizing gemini-3.5-flash
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, contextData } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        error: "GEMINI_API_KEY no está configurada en el servidor. Por favor, asegúrese de agregar la API Key en Settings > Secrets."
      });
    }

    const systemInstruction = `
Eres la Inteligencia Artificial analítica de Cafetería Malaka. Ayudas al dueño del negocio o al gerente con el análisis de los datos comerciales de la cafetería de forma clara, directa, amigable y sumamente precisa.

A continuación cuentas con el CONTEXTO actual de DATOS de ventas filtrados/obtenidos en el dashboard para responder:
- Total Ventas: ${contextData.totalVentaFormatted || "N/D"}
- Beneficio Estimado: ${contextData.beneficioFormatted || "N/D"} (${contextData.beneficioPercent || "0"}% de margen)
- Ticket Medio: ${contextData.ticketMedioFormatted || "N/D"}
- Transacciones (Tickets): ${contextData.totalTickets || "0"}
- Métodos de pago populares: ${JSON.stringify(contextData.paymentMethods || [])}
- Tipo de pedido (Consumos): ${JSON.stringify(contextData.orderTypes || [])}
- Productos Estrella (Más vendidos): ${JSON.stringify(contextData.starProducts || [])}
- Ventas diarias por día de la semana (Lunes a Sábado/Hoy): ${JSON.stringify(contextData.dailyTrend || [])}

Usa SÓLO estos datos numéricos reales para formular tus respuestas cuando te pregunten sobre estadísticas, ventas, productos populares o métodos de pago. 
No inventes ventas falsas de café u otros productos si no están en la información anterior o si no se relacionan proporcionalmente con lo que se aprecia.
Responde de manera ejecutiva, concisa y profesional en Español de España, usando viñetas bien espaciadas para enumerar conclusiones. Ofrece ideas útiles sobre cómo optimizar el negocio a partir de estas cifras (ej. si cierto método de pago es muy bajo, o si la tarta vende más que el espresso solo).
`;

    // Map chat history conforming to standard GoogleGenAI parameters
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      });
    }

    // Push the current user prompt
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.3,
      }
    });

    res.json({
      success: true,
      text: response.text || "No obtuve respuesta del modelo de lenguaje."
    });
  } catch (err: any) {
    console.error("Gemini chatbot endpoint error:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Error interno al consultar la IA."
    });
  }
});

// Setup Vite Dev Server / Production Static Serving
async function serve() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

serve();
