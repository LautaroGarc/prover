export type RoleId = "buyer" | string; // "buyer" or supplier id like "sup-norte"

export type Category =
  | "Ferretería e Industria"
  | "Electricidad y Energía"
  | "Informática y Redes"
  | "Construcción y Obra"
  | "Gastronomía e Insumos"
  | "Repuestos Automotor";

export type Urgency = "hoy" | "48hs" | "esta-semana";

export type StockStatus = "inmediato" | "24hs" | "a-pedido";

export type DemandStatus = "abierta" | "en-negociacion" | "acordada";

export type AgreementStage =
  | "sellado"
  | "pago-confirmado"
  | "despachado"
  | "entregado";

export type PaymentMethod =
  | "Transferencia bancaria"
  | "Mercado Pago"
  | "Efectivo contra entrega"
  | "Cuenta corriente 15 días";

export interface BuyerProfile {
  id: string;
  name: string;
  company: string;
  zone: string;
  completedDeals: number;
}

export interface SupplierProfile {
  id: string;
  name: string;
  zone: string;
  categories: Category[];
  rating: number;
  reviewCount: number;
  responseMinutes: number;
  verified: boolean;
  cuit: string;
}

export interface Demand {
  id: string;
  code: string;
  buyerId: string;
  title: string;
  description: string;
  category: Category;
  quantity: number;
  unit: string;
  maxBudgetTotal: number;
  zone: string;
  urgency: Urgency;
  condition: "nuevo" | "indistinto";
  status: DemandStatus;
  broadcastCount: number;
  createdAt: string;
}

export interface DealProposal {
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  deliveryEta: string;
  deliveryMethod: string;
  paymentMethod: PaymentMethod;
  warranty: string;
  notes?: string;
}

export interface Offer {
  id: string;
  demandId: string;
  supplierId: string;
  stockStatus: StockStatus;
  availableQty: number;
  unitPrice: number;
  totalPrice: number;
  deliveryEta: string;
  deliveryMethod: string;
  paymentMethod: PaymentMethod;
  warranty: string;
  status: "activa" | "aceptada" | "descartada";
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  offerId: string;
  senderRole: "buyer" | "supplier" | "system";
  senderName: string;
  kind: "text" | "proposal" | "system";
  body: string;
  proposal?: DealProposal;
  createdAt: string;
}

export interface Agreement {
  id: string;
  code: string;
  demandId: string;
  offerId: string;
  buyerId: string;
  supplierId: string;
  itemTitle: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  deliveryEta: string;
  deliveryMethod: string;
  paymentMethod: PaymentMethod;
  warranty: string;
  stage: AgreementStage;
  createdAt: string;
  updatedAt: string;
  rating?: number;
  reviewNote?: string;
}

export interface StoreData {
  buyer: BuyerProfile;
  suppliers: SupplierProfile[];
  demands: Demand[];
  offers: Offer[];
  messages: ChatMessage[];
  agreements: Agreement[];
}
