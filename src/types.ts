export interface RawTransaction {
  id_ticket?: any;
  id_ticket_formatted?: string;
  fecha?: any;
  fecha_formatted?: string;
  hora?: any;
  hora_formatted?: string;
  producto?: any;
  producto_formatted?: string;
  cantidad?: any;
  cantidad_formatted?: string;
  total_venta?: any;
  total_venta_formatted?: string;
  total_venta_euros?: any;
  metodo_de_pago?: any;
  metodo_de_pago_formatted?: string;
  tipo_de_pedido?: any;
  tipo_de_pedido_formatted?: string;
  categoria?: any;
  categoria_formatted?: string;
  subcategoria?: any;
  subcategoria_formatted?: string;
  beneficio?: any;
  beneficio_formatted?: string;
  [key: string]: any;
}

export interface Transaction {
  id: string;
  fecha: string;
  hora: string;
  producto: string;
  cantidad: number;
  totalVenta: number;
  totalVentaFormatted: string;
  metodoPago: "TARJETA" | "EFECTIVO" | "APP" | string;
  tipoPedido: "PARA LLEVAR" | "PARA TOMAR AQUÍ" | string;
  categoria: string;
  subcategoria: string;
  beneficio: number;
  beneficioFormatted: string;
}

export interface DashboardStats {
  totalVenta: number;
  totalVentaFormatted: string;
  totalVentaDiffPercent: number; // e.g. +5 vs yesterday
  beneficio: number;
  beneficioFormatted: string;
  beneficioPercent: number; // e.g. 38.7%
  ticketMedio: number;
  ticketMedioFormatted: string;
  totalTickets: number;
}

export interface ProductStar {
  producto: string;
  categoria: string;
  cantidadVendida: number;
  beneficio: number;
  beneficioFormatted: string;
}

export interface HourlySlot {
  slot: "MORNING" | "MID-DAY" | "AFTERNOON" | "EVENING" | string;
  current: number;
  yesterday: number;
}

export interface DailyTrend {
  dayName: string;
  totalSales: number;
  formattedSales: string;
}

export interface Filters {
  fecha: string; // "YYYY-MM-DD" or "Todas" or specific string
  categoria: string; // "Todas" or specific category
  subcategoria: string; // "Todas" or specific subcategory
  searchQuery: string;
}
