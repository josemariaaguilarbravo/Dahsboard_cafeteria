import { Transaction, HourlySlot, DailyTrend } from "../types";

// High-fidelity fallback transactions identical to Cafetería Malaka's records shown in the spreadsheet screenshots
export const fallbackTransactions: Transaction[] = [
  {
    id: "#BT-8492",
    fecha: "Hoy",
    hora: "11:42",
    producto: "Cappuccino Doble",
    cantidad: 1,
    totalVenta: 4.50,
    totalVentaFormatted: "€4,50",
    metodoPago: "TARJETA",
    tipoPedido: "PARA LLEVAR",
    categoria: "CAFÉS",
    subcategoria: "ESPRESSO",
    beneficio: 1.80,
    beneficioFormatted: "€1,80"
  },
  {
    id: "#BT-8491",
    fecha: "Hoy",
    hora: "11:35",
    producto: "Flat White + Croissant",
    cantidad: 2,
    totalVenta: 6.80,
    totalVentaFormatted: "€6,80",
    metodoPago: "TARJETA",
    tipoPedido: "PARA LLEVAR",
    categoria: "CAFÉS",
    subcategoria: "ESPRESSO/PASTELERÍA",
    beneficio: 2.70,
    beneficioFormatted: "€2,70"
  },
  {
    id: "#BT-8490",
    fecha: "Hoy",
    hora: "11:28",
    producto: "Espresso Solo",
    cantidad: 1,
    totalVenta: 1.80,
    totalVentaFormatted: "€1,80",
    metodoPago: "EFECTIVO",
    tipoPedido: "PARA TOMAR AQUÍ",
    categoria: "CAFÉS",
    subcategoria: "ESPRESSO",
    beneficio: 0.70,
    beneficioFormatted: "€0,70"
  },
  {
    id: "#BT-8489",
    fecha: "Hoy",
    hora: "11:15",
    producto: "Cookie Choco Chip x2",
    cantidad: 2,
    totalVenta: 4.40,
    totalVentaFormatted: "€4,40",
    metodoPago: "APP",
    tipoPedido: "PARA LLEVAR",
    categoria: "SNACKS",
    subcategoria: "GALLETAS",
    beneficio: 1.70,
    beneficioFormatted: "€1,70"
  },
  {
    id: "#BT-8488",
    fecha: "Hoy",
    hora: "11:02",
    producto: "Iced Latte Grande",
    cantidad: 1,
    totalVenta: 5.20,
    totalVentaFormatted: "€5,20",
    metodoPago: "TARJETA",
    tipoPedido: "PARA LLEVAR",
    categoria: "CAFÉS",
    subcategoria: "ICED COFFEE",
    beneficio: 2.00,
    beneficioFormatted: "€2,00"
  },
  {
    id: "#BT-8487",
    fecha: "Hoy",
    hora: "10:55",
    producto: "Desayuno Especial",
    cantidad: 1,
    totalVenta: 9.50,
    totalVentaFormatted: "€9,50",
    metodoPago: "EFECTIVO",
    tipoPedido: "PARA TOMAR AQUÍ",
    categoria: "DESAYUNOS",
    subcategoria: "COMBOS",
    beneficio: 3.80,
    beneficioFormatted: "€3,80"
  },
  {
    id: "#BT-8486",
    fecha: "Ayer",
    hora: "17:15",
    producto: "Matcha Latte",
    cantidad: 1,
    totalVenta: 4.80,
    totalVentaFormatted: "€4,80",
    metodoPago: "TARJETA",
    tipoPedido: "PARA LLEVAR",
    categoria: "TÉS/SPECIALTY",
    subcategoria: "TEAS",
    beneficio: 1.90,
    beneficioFormatted: "€1,90"
  },
  {
    id: "#BT-8485",
    fecha: "Ayer",
    hora: "16:22",
    producto: "Tarta de Queso C/ Arándanos",
    cantidad: 1,
    totalVenta: 5.50,
    totalVentaFormatted: "€5,50",
    metodoPago: "TARJETA",
    tipoPedido: "PARA TOMAR AQUÍ",
    categoria: "POSTRES",
    subcategoria: "CAKES",
    beneficio: 2.10,
    beneficioFormatted: "€2,10"
  },
  {
    id: "#BT-8484",
    fecha: "Ayer",
    hora: "14:40",
    producto: "Zumo de Naranja Natural",
    cantidad: 1,
    totalVenta: 3.80,
    totalVentaFormatted: "€3,80",
    metodoPago: "EFECTIVO",
    tipoPedido: "PARA TOMAR AQUÍ",
    categoria: "ZUMOS",
    subcategoria: "NATURAL",
    beneficio: 1.40,
    beneficioFormatted: "€1,40"
  },
  {
    id: "#BT-8483",
    fecha: "Ayer",
    hora: "12:10",
    producto: "Avocado Toast en Hogaza",
    cantidad: 2,
    totalVenta: 12.00,
    totalVentaFormatted: "€12,00",
    metodoPago: "APP",
    tipoPedido: "PARA TOMAR AQUÍ",
    categoria: "DESAYUNOS",
    subcategoria: "TOASTS",
    beneficio: 4.60,
    beneficioFormatted: "€4,60"
  },
  {
    id: "#BT-8482",
    fecha: "Ayer",
    hora: "09:30",
    producto: "Cappuccino Doble",
    cantidad: 2,
    totalVenta: 9.00,
    totalVentaFormatted: "€9,00",
    metodoPago: "TARJETA",
    tipoPedido: "PARA LLEVAR",
    categoria: "CAFÉS",
    subcategoria: "ESPRESSO",
    beneficio: 3.60,
    beneficioFormatted: "€3,60"
  },
  {
    id: "#BT-8481",
    fecha: "Ayer",
    hora: "08:15",
    producto: "Croissant Artesano",
    cantidad: 1,
    totalVenta: 2.50,
    totalVentaFormatted: "€2,50",
    metodoPago: "EFECTIVO",
    tipoPedido: "PARA LLEVAR",
    categoria: "BOLLERÍA",
    subcategoria: "PASTELERÍA",
    beneficio: 1.00,
    beneficioFormatted: "€1,00"
  }
];

// Add generic transactions behind to reach a realistic 147 tickets sales
for (let i = 0; i < 135; i++) {
  const productsList = [
    { name: "Cappuccino Doble", price: 4.50, cat: "CAFÉS", sub: "ESPRESSO", margin: 1.80 },
    { name: "Croissant Artesano", price: 2.50, cat: "BOLLERÍA", sub: "PASTELERÍA", margin: 1.00 },
    { name: "Flat White", price: 3.80, cat: "CAFÉS", sub: "ESPRESSO", margin: 1.50 },
    { name: "Cookie Choco Chip", price: 2.20, cat: "SNACKS", sub: "GALLETAS", margin: 0.85 },
    { name: "Espresso Solo", price: 1.80, cat: "CAFÉS", sub: "ESPRESSO", margin: 0.70 },
    { name: "Iced Latte Grande", price: 5.20, cat: "CAFÉS", sub: "ICED COFFEE", margin: 2.00 },
    { name: "Desayuno Especial", price: 9.50, cat: "DESAYUNOS", sub: "COMBOS", margin: 3.80 }
  ];
  const prod = productsList[Math.floor(Math.random() * productsList.length)];
  const qty = Math.random() > 0.8 ? 2 : 1;
  const price = prod.price * qty;
  const pMethod = Math.random() > 0.35 ? "TARJETA" : (Math.random() > 0.3 ? "EFECTIVO" : "APP");
  const ordType = Math.random() > 0.4 ? "PARA LLEVAR" : "PARA TOMAR AQUÍ";
  const hours = String(Math.floor(Math.random() * 15) + 7).padStart(2, "0");
  const mins = String(Math.floor(Math.random() * 60)).padStart(2, "0");

  fallbackTransactions.push({
    id: `#BT-${8480 - i}`,
    fecha: Math.random() > 0.4 ? "Hoy" : "Ayer",
    hora: `${hours}:${mins}`,
    producto: qty > 1 ? `${prod.name} x${qty}` : prod.name,
    cantidad: qty,
    totalVenta: price,
    totalVentaFormatted: `€${price.toFixed(2).replace(".", ",")}`,
    metodoPago: pMethod,
    tipoPedido: ordType,
    categoria: prod.cat,
    subcategoria: prod.sub,
    beneficio: prod.margin * qty,
    beneficioFormatted: `€${(prod.margin * qty).toFixed(2).replace(".", ",")}`
  });
}

// Fallback trends and compartments mirroring the exact mock state
export const fallbackDailyTrend: DailyTrend[] = [
  { dayName: "Lunes", totalSales: 820.40, formattedSales: "€820,40" },
  { dayName: "Martes", totalSales: 940.10, formattedSales: "€940,10" },
  { dayName: "Miércoles", totalSales: 1540.20, formattedSales: "€1.540,20" },
  { dayName: "Jueves", totalSales: 1120.50, formattedSales: "€1.120,50" },
  { dayName: "Viernes", totalSales: 1310.80, formattedSales: "€1.310,80" },
  { dayName: "Sábado", totalSales: 1480.95, formattedSales: "€1.480,95" },
  { dayName: "Hoy", totalSales: 1245.50, formattedSales: "€1.245,50" }
];

export const fallbackHourlyVolume: HourlySlot[] = [
  { slot: "Morning", current: 410.50, yesterday: 380.00 },
  { slot: "Mid-day", current: 520.20, yesterday: 490.50 },
  { slot: "Afternoon", current: 215.10, yesterday: 230.20 },
  { slot: "Evening", current: 99.70, yesterday: 110.80 }
];
