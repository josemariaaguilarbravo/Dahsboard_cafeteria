import { RawTransaction, Transaction } from "../types";

// Helper to clean and parse float numbers from cells (handles Spanish and English currency formats)
export function cleanNumber(val: any): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === "number") return val;
  
  let str = String(val).replace(/€|\$|\s/g, "").trim();
  
  // Handle Spanish decimals: e.g. "1.245,50" -> "1245.50" or "151,20" -> "151.20"
  if (str.includes(".") && str.includes(",")) {
    // If it contains both, usually dot is thousand separator and comma is decimal (Spain schema: 1.245,50)
    str = str.replace(/\./g, "").replace(",", ".");
  } else if (str.includes(",")) {
    // If it has only a comma, it could be decimal (e.g. 151,20) or thousand separator (e.g. 1,245)
    const lastCommaIndex = str.lastIndexOf(",");
    const afterComma = str.substring(lastCommaIndex + 1);
    if (afterComma.length === 2 || afterComma.length === 1) {
      str = str.replace(",", ".");
    } else {
      // Thousands separator with no decimal, e.g. "1,245"
      str = str.replace(/,/g, "");
    }
  }
  
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

// Convert a clean numeric value to formatted euros
export function formatEuros(num: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}

// Maps raw spreadsheet row to normalized Transaction
export function mapRawRowToTransaction(row: RawTransaction, index: number): Transaction {
  // Try to find the keys that represent values even if columns have slightly different labels in Google Sheets.
  const findValue = (possibleKeys: string[]): any => {
    for (const key of possibleKeys) {
      if (row[key] !== undefined) return row[key];
    }
    // Also try looking through raw keys without underscores
    const rawKeys = Object.keys(row);
    for (const pKey of possibleKeys) {
      const flatPKey = pKey.replace(/_/g, "");
      const foundKey = rawKeys.find(rk => rk.replace(/_/g, "") === flatPKey);
      if (foundKey) return row[foundKey];
    }
    return null;
  };

  const idRaw = findValue(["id_ticket", "idticket", "ticket_id", "id", "ticket"]);
  const id = idRaw !== null ? String(idRaw) : `#BT-${8487 + index}`;

  const fechaRaw = findValue(["fecha", "date", "dia"]);
  const fecha = fechaRaw !== null ? String(fechaRaw) : "Hoy";

  const horaRaw = findValue(["hora", "time"]);
  const hora = horaRaw !== null ? String(horaRaw) : "12:00";

  const productoRaw = findValue(["producto", "product", "item"]);
  const producto = productoRaw !== null ? String(productoRaw) : "Café Solo";

  const cantidadRaw = findValue(["cantidad", "quantity", "cant", "unidades"]);
  const cantidad = cantidadRaw !== null ? parseInt(String(cantidadRaw), 10) || 1 : 1;

  const totalVentaRaw = findValue(["total_venta", "totalventa", "total", "monto", "sale", "precio"]);
  const totalVenta = cleanNumber(totalVentaRaw);
  
  // Format total payment
  const totalFormattedFormatted = findValue(["total_venta_formatted", "totalventa_formatted", "total_formatted"]);
  const totalVentaFormatted = totalFormattedFormatted || formatEuros(totalVenta);

  const metodoPagoRaw = findValue(["metodo_de_pago", "metododepago", "metodo_pago", "payment_method", "pago"]);
  const metodoPago = metodoPagoRaw !== null ? String(metodoPagoRaw).toUpperCase().trim() : "TARJETA";

  const tipoPedidoRaw = findValue(["tipo_consumo", "tipoconsumo", "tipo_de_pedido", "tipodepedido", "tipo_pedido", "order_type", "pedido", "tipo"]);
  const tipoPedido = tipoPedidoRaw !== null ? String(tipoPedidoRaw).toUpperCase().trim() : "PARA LLEVAR";

  const categoriaRaw = findValue(["categoria", "category", "seccion"]);
  const categoria = categoriaRaw !== null ? String(categoriaRaw).toUpperCase().trim() : "CAFÉS";

  const subcategoriaRaw = findValue(["subcategoria", "subcategory", "grupo"]);
  const subcategoria = subcategoriaRaw !== null ? String(subcategoriaRaw).toUpperCase().trim() : "ESPRESSO";

  // Beneficio/Profit is usually calculated as total minus cost, 
  // or exists in a "beneficio" column. If not present, we default to ~38.7% margin
  const beneficioRaw = findValue(["beneficio", "profit", "margen", "ganancia"]);
  const beneficio = beneficioRaw !== null ? cleanNumber(beneficioRaw) : totalVenta * 0.387;
  const beneficioFormatted = formatEuros(beneficio);

  return {
    id,
    fecha,
    hora,
    producto,
    cantidad,
    totalVenta,
    totalVentaFormatted,
    metodoPago,
    tipoPedido,
    categoria,
    subcategoria,
    beneficio,
    beneficioFormatted
  };
}
