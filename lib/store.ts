import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import type {
  Agreement,
  AgreementStage,
  Category,
  ChatMessage,
  DealProposal,
  Demand,
  Offer,
  PaymentMethod,
  StockStatus,
  StoreData,
  Urgency,
} from "./types";

const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME,
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "prover-data")
  : path.join(process.cwd(), ".prover-data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const globalStore = globalThis as typeof globalThis & {
  __proverStore?: StoreData;
};

function minutesAgo(mins: number): string {
  return new Date(Date.now() - mins * 60_000).toISOString();
}

export function createSeedData(): StoreData {
  return {
    buyer: {
      id: "buyer-martin",
      name: "Martín Echeverría",
      company: "Estudio & Obras Echeverría",
      zone: "Palermo / CABA",
      completedDeals: 14,
    },
    suppliers: [
      {
        id: "sup-norte",
        name: "Ferretería Industrial Norte",
        zone: "Munro, GBA Norte",
        categories: ["Ferretería e Industria", "Construcción y Obra", "Electricidad y Energía"],
        rating: 4.9,
        reviewCount: 84,
        responseMinutes: 6,
        verified: true,
        cuit: "30-71429811-4",
      },
      {
        id: "sup-delta",
        name: "ElectroDelta Suministros",
        zone: "Villa Crespo, CABA",
        categories: ["Electricidad y Energía", "Informática y Redes", "Ferretería e Industria"],
        rating: 4.8,
        reviewCount: 51,
        responseMinutes: 9,
        verified: true,
        cuit: "30-71608322-9",
      },
      {
        id: "sup-sur",
        name: "Distribuidora Surpack",
        zone: "Avellaneda, GBA Sur",
        categories: ["Construcción y Obra", "Gastronomía e Insumos", "Repuestos Automotor"],
        rating: 4.7,
        reviewCount: 39,
        responseMinutes: 12,
        verified: true,
        cuit: "30-71204451-2",
      },
      {
        id: "sup-redtech",
        name: "RedTech Mayorista",
        zone: "Belgrano, CABA",
        categories: ["Informática y Redes", "Electricidad y Energía"],
        rating: 4.9,
        reviewCount: 62,
        responseMinutes: 5,
        verified: true,
        cuit: "30-71799210-1",
      },
    ],
    demands: [
      {
        id: "dem-101",
        code: "DEM-4081",
        buyerId: "buyer-martin",
        title: "Cable subterráneo Sintenax 4x10mm (rollo x 50m) + 12 térmicas Schneider 32A",
        description:
          "Necesito cable normalizado IRAM 2178 con sello de seguridad y disyuntores/térmicas línea Acti9 o Easy9 para tablero trifásico de obra en Palermo. Necesito factura A y entrega hoy antes de las 18 hs o retiro en CABA/Zona Norte.",
        category: "Electricidad y Energía",
        quantity: 1,
        unit: "lote completo",
        maxBudgetTotal: 495000,
        zone: "Palermo, CABA",
        urgency: "hoy",
        condition: "nuevo",
        status: "en-negociacion",
        broadcastCount: 18,
        createdAt: minutesAgo(42),
      },
      {
        id: "dem-102",
        code: "DEM-4082",
        buyerId: "buyer-martin",
        title: "Switch PoE administrable 24 puertos Gigabit (Ubiquiti o Mikrotik) con 2 SFP+",
        description:
          "Para montaje en rack de oficina nueva en Núñez. Preferencia por Ubiquiti USW-24-PoE o Mikrotik CRS328-24P-4S+RM. Con garantía oficial en Argentina y stock real para retirar mañana.",
        category: "Informática y Redes",
        quantity: 2,
        unit: "unidades",
        maxBudgetTotal: 1180000,
        zone: "Núñez, CABA",
        urgency: "48hs",
        condition: "nuevo",
        status: "abierta",
        broadcastCount: 14,
        createdAt: minutesAgo(95),
      },
      {
        id: "dem-103",
        code: "DEM-4083",
        buyerId: "buyer-martin",
        title: "Bolsones de porcelanato gris cemento 60x60 rectificado primera calidad",
        description:
          "Busco 48 m² mismo lote y calibre (tono uniforme) para reforma comercial. Puede ser Cerro Negro, Vite o Ilva. Se descarga en planta baja con acceso para camión chico.",
        category: "Construcción y Obra",
        quantity: 48,
        unit: "m²",
        maxBudgetTotal: 1320000,
        zone: "Colegiales, CABA",
        urgency: "esta-semana",
        condition: "nuevo",
        status: "abierta",
        broadcastCount: 22,
        createdAt: minutesAgo(160),
      },
      {
        id: "dem-104",
        code: "DEM-4079",
        buyerId: "buyer-martin",
        title: "Taladro percutor brushless 18V con 2 baterías 5Ah y cargador rápido",
        description:
          "DeWalt DCD996 o Makita DHP486 en maletín original. Para cuadrilla de instalación, se cierra hoy con el mejor precio y entrega inmediata.",
        category: "Ferretería e Industria",
        quantity: 2,
        unit: "kits",
        maxBudgetTotal: 860000,
        zone: "Palermo, CABA",
        urgency: "hoy",
        condition: "nuevo",
        status: "acordada",
        broadcastCount: 16,
        createdAt: minutesAgo(310),
      },
    ],
    offers: [
      {
        id: "off-201",
        demandId: "dem-101",
        supplierId: "sup-delta",
        stockStatus: "inmediato",
        availableQty: 1,
        unitPrice: 468000,
        totalPrice: 468000,
        deliveryEta: "Hoy antes de las 17:30 hs",
        deliveryMethod: "Flete propio a Palermo sin cargo",
        paymentMethod: "Transferencia bancaria",
        warranty: "Garantía oficial Schneider 24 meses + certificado IRAM",
        status: "activa",
        createdAt: minutesAgo(34),
      },
      {
        id: "off-202",
        demandId: "dem-101",
        supplierId: "sup-norte",
        stockStatus: "inmediato",
        availableQty: 1,
        unitPrice: 482000,
        totalPrice: 482000,
        deliveryEta: "Retiro en 30 min en Munro o envío en 3 hs",
        deliveryMethod: "Envío expreso ($12.000) o retiro en mostrador",
        paymentMethod: "Cuenta corriente 15 días",
        warranty: "Factura A + garantía directa de fábrica",
        status: "activa",
        createdAt: minutesAgo(26),
      },
      {
        id: "off-203",
        demandId: "dem-102",
        supplierId: "sup-redtech",
        stockStatus: "inmediato",
        availableQty: 2,
        unitPrice: 565000,
        totalPrice: 1130000,
        deliveryEta: "Mañana 10:00 hs",
        deliveryMethod: "Moto/utilitario asegurado en CABA",
        paymentMethod: "Transferencia bancaria",
        warranty: "12 meses oficial Mikrotik AR (CRS328-24P-4S+RM)",
        status: "activa",
        createdAt: minutesAgo(62),
      },
      {
        id: "off-204",
        demandId: "dem-104",
        supplierId: "sup-norte",
        stockStatus: "inmediato",
        availableQty: 2,
        unitPrice: 410000,
        totalPrice: 820000,
        deliveryEta: "Entregado hoy 14:15 hs",
        deliveryMethod: "Flete propio sin cargo",
        paymentMethod: "Transferencia bancaria",
        warranty: "3 años oficial DeWalt Argentina",
        status: "aceptada",
        createdAt: minutesAgo(290),
      },
    ],
    messages: [
      {
        id: "msg-301",
        offerId: "off-201",
        senderRole: "supplier",
        senderName: "ElectroDelta Suministros",
        kind: "text",
        body: "Hola Martín, tenemos stock físico en Villa Crespo del rollo Sintenax 4x10mm Prysmian (50m) y las 12 térmicas Schneider Acti9 32A curva C. Te lo podemos mandar hoy antes de las 17:30 con factura A.",
        createdAt: minutesAgo(34),
      },
      {
        id: "msg-302",
        offerId: "off-201",
        senderRole: "buyer",
        senderName: "Martín Echeverría",
        kind: "text",
        body: "Excelente que sea Prysmian y Acti9. ¿Si transferimos ahora mismo me lo dejás en $455.000 final con envío a Honduras al 4800?",
        createdAt: minutesAgo(24),
      },
      {
        id: "msg-303",
        offerId: "off-201",
        senderRole: "supplier",
        senderName: "ElectroDelta Suministros",
        kind: "proposal",
        body: "Cerramos en $458.000 final con flete sin cargo y entrega hoy antes de las 17:30 hs. Te dejo la propuesta lista para sellar.",
        proposal: {
          unitPrice: 458000,
          quantity: 1,
          totalPrice: 458000,
          deliveryEta: "Hoy antes de las 17:30 hs",
          deliveryMethod: "Flete propio a Honduras 4800 (sin cargo)",
          paymentMethod: "Transferencia bancaria",
          warranty: "Garantía oficial Schneider 24 meses + certificado IRAM",
          notes: "Incluye Factura A. Se despacha al recibir comprobante.",
        },
        createdAt: minutesAgo(16),
      },
      {
        id: "msg-304",
        offerId: "off-202",
        senderRole: "supplier",
        senderName: "Ferretería Industrial Norte",
        kind: "text",
        body: "Tenemos todo en depósito Munro (cable IMSA 4x10mm + Schneider Easy9 32A). Si ya operás con nosotros podemos pasarlo por cuenta corriente a 15 días.",
        createdAt: minutesAgo(26),
      },
      {
        id: "msg-305",
        offerId: "off-203",
        senderRole: "supplier",
        senderName: "RedTech Mayorista",
        kind: "text",
        body: "Tenemos 4 unidades en stock real de Mikrotik CRS328-24P-4S+RM (24 PoE + 4 SFP+ 10G). Te cotizamos 2 unidades con orejas de rack incluidas.",
        createdAt: minutesAgo(62),
      },
      {
        id: "msg-306",
        offerId: "off-204",
        senderRole: "system",
        senderName: "Prover",
        kind: "system",
        body: "Acuerdo PRV-2026-0419 sellado por $820.000. Ambas partes confirmaron precio, entrega y garantía.",
        createdAt: minutesAgo(250),
      },
    ],
    agreements: [
      {
        id: "agr-501",
        code: "PRV-2026-0419",
        demandId: "dem-104",
        offerId: "off-204",
        buyerId: "buyer-martin",
        supplierId: "sup-norte",
        itemTitle: "Taladro percutor brushless 18V con 2 baterías 5Ah y cargador rápido",
        quantity: 2,
        unit: "kits",
        unitPrice: 410000,
        totalPrice: 820000,
        deliveryEta: "Entregado hoy 14:15 hs",
        deliveryMethod: "Flete propio sin cargo",
        paymentMethod: "Transferencia bancaria",
        warranty: "3 años oficial DeWalt Argentina",
        stage: "despachado",
        createdAt: minutesAgo(250),
        updatedAt: minutesAgo(45),
      },
    ],
  };
}

let writeQueue: Promise<unknown> = Promise.resolve();

async function persistStoreFile(data: StoreData): Promise<void> {
  globalStore.__proverStore = data;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // Fallback gracefully to in-memory state if the runtime filesystem is read-only.
  }
}

async function ensureStoreFile(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as StoreData;
    globalStore.__proverStore = parsed;
    return parsed;
  } catch {
    if (globalStore.__proverStore) {
      return globalStore.__proverStore;
    }
    const seed = createSeedData();
    await persistStoreFile(seed);
    return seed;
  }
}

export async function readStore(): Promise<StoreData> {
  return ensureStoreFile();
}

export async function mutateStore<T>(
  updater: (data: StoreData) => T | Promise<T>,
): Promise<T> {
  let result!: T;
  writeQueue = writeQueue.then(async () => {
    const data = await ensureStoreFile();
    result = await updater(data);
    await persistStoreFile(data);
  });
  await writeQueue;
  return result;
}

export async function resetStore(): Promise<StoreData> {
  const seed = createSeedData();
  await persistStoreFile(seed);
  return seed;
}

export function createDemandRecord(
  data: StoreData,
  input: {
    title: string;
    description: string;
    category: Category;
    quantity: number;
    unit: string;
    maxBudgetTotal: number;
    zone: string;
    urgency: Urgency;
    condition: "nuevo" | "indistinto";
  },
): Demand {
  const matchingSuppliers = data.suppliers.filter((s) =>
    s.categories.includes(input.category),
  ).length;
  const codeNum = 4084 + data.demands.length;
  const demand: Demand = {
    id: `dem-${crypto.randomUUID().slice(0, 8)}`,
    code: `DEM-${codeNum}`,
    buyerId: data.buyer.id,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category,
    quantity: Math.max(1, Math.round(input.quantity)),
    unit: input.unit.trim() || "unidades",
    maxBudgetTotal: Math.max(1000, Math.round(input.maxBudgetTotal)),
    zone: input.zone.trim(),
    urgency: input.urgency,
    condition: input.condition,
    status: "abierta",
    broadcastCount: Math.max(12, matchingSuppliers * 6 + 4),
    createdAt: new Date().toISOString(),
  };
  data.demands.unshift(demand);
  return demand;
}

export function createOfferRecord(
  data: StoreData,
  input: {
    demandId: string;
    supplierId: string;
    stockStatus: StockStatus;
    availableQty: number;
    unitPrice: number;
    deliveryEta: string;
    deliveryMethod: string;
    paymentMethod: PaymentMethod;
    warranty: string;
    openingMessage: string;
  },
): { offer: Offer; message: ChatMessage } {
  const demand = data.demands.find((d) => d.id === input.demandId);
  if (!demand) throw new Error("Demanda no encontrada");
  if (demand.status === "acordada") {
    throw new Error("Esta demanda ya tiene un acuerdo cerrado");
  }
  const supplier = data.suppliers.find((s) => s.id === input.supplierId);
  if (!supplier) throw new Error("Proveedor no encontrado");

  const existing = data.offers.find(
    (o) => o.demandId === input.demandId && o.supplierId === input.supplierId,
  );
  if (existing) {
    throw new Error("Este proveedor ya envió una oferta para esta demanda");
  }

  const qty = Math.max(1, Math.round(input.availableQty));
  const unitPrice = Math.max(100, Math.round(input.unitPrice));
  const totalPrice = unitPrice * Math.min(qty, demand.quantity);

  const offer: Offer = {
    id: `off-${crypto.randomUUID().slice(0, 8)}`,
    demandId: demand.id,
    supplierId: supplier.id,
    stockStatus: input.stockStatus,
    availableQty: qty,
    unitPrice,
    totalPrice,
    deliveryEta: input.deliveryEta.trim(),
    deliveryMethod: input.deliveryMethod.trim(),
    paymentMethod: input.paymentMethod,
    warranty: input.warranty.trim(),
    status: "activa",
    createdAt: new Date().toISOString(),
  };
  data.offers.push(offer);

  if (demand.status === "abierta") {
    demand.status = "en-negociacion";
  }

  const message: ChatMessage = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    offerId: offer.id,
    senderRole: "supplier",
    senderName: supplier.name,
    kind: "text",
    body:
      input.openingMessage.trim() ||
      `Confirmamos stock (${qty} ${demand.unit}). Cotización enviada por ${totalPrice}.`,
    createdAt: new Date().toISOString(),
  };
  data.messages.push(message);

  return { offer, message };
}

export function addChatMessageRecord(
  data: StoreData,
  input: {
    offerId: string;
    senderRole: "buyer" | "supplier";
    kind: "text" | "proposal";
    body: string;
    proposal?: DealProposal;
  },
): ChatMessage {
  const offer = data.offers.find((o) => o.id === input.offerId);
  if (!offer) throw new Error("Oferta no encontrada");
  const supplier = data.suppliers.find((s) => s.id === offer.supplierId);
  const senderName =
    input.senderRole === "buyer" ? data.buyer.name : (supplier?.name ?? "Proveedor");

  let normalizedProposal: DealProposal | undefined;
  if (input.kind === "proposal" && input.proposal) {
    const qty = Math.max(1, Math.round(input.proposal.quantity));
    const unitPrice = Math.max(100, Math.round(input.proposal.unitPrice));
    normalizedProposal = {
      ...input.proposal,
      quantity: qty,
      unitPrice,
      totalPrice: qty * unitPrice,
    };
    offer.unitPrice = unitPrice;
    offer.totalPrice = qty * unitPrice;
    offer.deliveryEta = normalizedProposal.deliveryEta;
    offer.deliveryMethod = normalizedProposal.deliveryMethod;
    offer.paymentMethod = normalizedProposal.paymentMethod;
    offer.warranty = normalizedProposal.warranty;
  }

  const message: ChatMessage = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    offerId: offer.id,
    senderRole: input.senderRole,
    senderName,
    kind: input.kind,
    body: input.body.trim(),
    proposal: normalizedProposal,
    createdAt: new Date().toISOString(),
  };
  data.messages.push(message);
  return message;
}

export function sealAgreementRecord(
  data: StoreData,
  input: { offerId: string; proposal?: DealProposal },
): Agreement {
  const offer = data.offers.find((o) => o.id === input.offerId);
  if (!offer) throw new Error("Oferta no encontrada");
  const demand = data.demands.find((d) => d.id === offer.demandId);
  if (!demand) throw new Error("Demanda no encontrada");
  if (demand.status === "acordada") {
    throw new Error("Esta demanda ya posee un acuerdo sellado");
  }

  const terms = input.proposal ?? {
    unitPrice: offer.unitPrice,
    quantity: Math.min(offer.availableQty, demand.quantity),
    totalPrice: offer.totalPrice,
    deliveryEta: offer.deliveryEta,
    deliveryMethod: offer.deliveryMethod,
    paymentMethod: offer.paymentMethod,
    warranty: offer.warranty,
  };

  const now = new Date().toISOString();
  const code = `PRV-2026-${String(420 + data.agreements.length).padStart(4, "0")}`;

  const agreement: Agreement = {
    id: `agr-${crypto.randomUUID().slice(0, 8)}`,
    code,
    demandId: demand.id,
    offerId: offer.id,
    buyerId: demand.buyerId,
    supplierId: offer.supplierId,
    itemTitle: demand.title,
    quantity: terms.quantity,
    unit: demand.unit,
    unitPrice: terms.unitPrice,
    totalPrice: terms.totalPrice,
    deliveryEta: terms.deliveryEta,
    deliveryMethod: terms.deliveryMethod,
    paymentMethod: terms.paymentMethod,
    warranty: terms.warranty,
    stage: "sellado",
    createdAt: now,
    updatedAt: now,
  };

  data.agreements.unshift(agreement);
  demand.status = "acordada";
  data.buyer.completedDeals += 1;

  for (const item of data.offers) {
    if (item.demandId === demand.id) {
      item.status = item.id === offer.id ? "aceptada" : "descartada";
    }
  }

  data.messages.push({
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    offerId: offer.id,
    senderRole: "system",
    senderName: "Prover",
    kind: "system",
    body: `Acuerdo ${code} sellado. Condiciones bloqueadas y notificación enviada a ambas partes.`,
    createdAt: now,
  });

  return agreement;
}

export function updateAgreementRecord(
  data: StoreData,
  id: string,
  input: { stage?: AgreementStage; rating?: number; reviewNote?: string },
): Agreement {
  const agreement = data.agreements.find((a) => a.id === id);
  if (!agreement) throw new Error("Acuerdo no encontrado");

  if (input.stage) {
    agreement.stage = input.stage;
  }
  if (typeof input.rating === "number" && input.rating >= 1 && input.rating <= 5) {
    const firstRating = agreement.rating === undefined;
    agreement.rating = Math.round(input.rating);
    agreement.reviewNote = input.reviewNote?.trim() ?? "";

    const supplier = data.suppliers.find((s) => s.id === agreement.supplierId);
    if (supplier && firstRating) {
      const total = supplier.rating * supplier.reviewCount + agreement.rating;
      supplier.reviewCount += 1;
      supplier.rating = Math.round((total / supplier.reviewCount) * 10) / 10;
    }
  }

  agreement.updatedAt = new Date().toISOString();
  return agreement;
}

export function simulateSupplierResponses(
  data: StoreData,
  demandId: string,
): Offer[] {
  const demand = data.demands.find((d) => d.id === demandId);
  if (!demand) throw new Error("Demanda no encontrada");
  if (demand.status === "acordada") return [];

  const alreadyQuotedIds = new Set(
    data.offers.filter((o) => o.demandId === demand.id).map((o) => o.supplierId),
  );

  const candidates = [
    ...data.suppliers.filter(
      (s) => !alreadyQuotedIds.has(s.id) && s.categories.includes(demand.category),
    ),
    ...data.suppliers.filter(
      (s) => !alreadyQuotedIds.has(s.id) && !s.categories.includes(demand.category),
    ),
  ].slice(0, 2);

  const baseUnit = Math.max(
    500,
    Math.round(demand.maxBudgetTotal / Math.max(1, demand.quantity)),
  );
  const created: Offer[] = [];

  candidates.forEach((supplier, idx) => {
    const factor = idx === 0 ? 0.93 : 0.97;
    const unitPrice = Math.round((baseUnit * factor) / 100) * 100;
    const { offer } = createOfferRecord(data, {
      demandId: demand.id,
      supplierId: supplier.id,
      stockStatus: idx === 0 ? "inmediato" : "24hs",
      availableQty: demand.quantity,
      unitPrice,
      deliveryEta: idx === 0 ? "Hoy en 3 horas" : "Mañana antes de las 12 hs",
      deliveryMethod:
        idx === 0
          ? `Flete directo a ${demand.zone} sin cargo`
          : `Retiro en ${supplier.zone} o envío coordinado`,
      paymentMethod:
        idx === 0 ? "Transferencia bancaria" : "Mercado Pago",
      warranty: "Factura A/B + garantía escrita de 12 meses",
      openingMessage:
        idx === 0
          ? `Hola ${data.buyer.name.split(" ")[0]}, tenemos stock inmediato de "${demand.title}" en nuestro depósito. Podemos despachar hoy mismo con entrega directa en ${demand.zone}.`
          : `Buenas, confirmamos disponibilidad para cubrir los ${demand.quantity} ${demand.unit}. Si necesitás ajustar forma de pago o horario de entrega, lo cerramos por acá.`,
    });
    created.push(offer);
  });

  return created;
}
