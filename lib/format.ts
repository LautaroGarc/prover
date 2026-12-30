import type { AgreementStage, StockStatus, Urgency } from "./types";

const arsFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export function formatARS(amount: number): string {
  return arsFormatter.format(amount);
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.max(1, Math.round(diffMs / 60000));
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.round(hours / 24);
  return `hace ${days} d`;
}

export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export const URGENCY_LABELS: Record<Urgency, string> = {
  hoy: "Para hoy",
  "48hs": "En 48 hs",
  "esta-semana": "Esta semana",
};

export const STOCK_LABELS: Record<StockStatus, string> = {
  inmediato: "Stock inmediato",
  "24hs": "Stock en 24 hs",
  "a-pedido": "A pedido (72 hs)",
};

export const STAGE_LABELS: Record<AgreementStage, string> = {
  sellado: "Acuerdo sellado",
  "pago-confirmado": "Pago confirmado",
  despachado: "Despachado / Listo",
  entregado: "Entregado",
};

export const STAGE_ORDER: AgreementStage[] = [
  "sellado",
  "pago-confirmado",
  "despachado",
  "entregado",
];

export const CATEGORIES = [
  "Ferretería e Industria",
  "Electricidad y Energía",
  "Informática y Redes",
  "Construcción y Obra",
  "Gastronomía e Insumos",
  "Repuestos Automotor",
] as const;

export const PAYMENT_METHODS = [
  "Transferencia bancaria",
  "Mercado Pago",
  "Efectivo contra entrega",
  "Cuenta corriente 15 días",
] as const;
