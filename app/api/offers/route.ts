import { NextResponse } from "next/server";
import { createOfferRecord, mutateStore } from "@/lib/store";
import type { PaymentMethod, StockStatus } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      demandId?: string;
      supplierId?: string;
      stockStatus?: StockStatus;
      availableQty?: number;
      unitPrice?: number;
      deliveryEta?: string;
      deliveryMethod?: string;
      paymentMethod?: PaymentMethod;
      warranty?: string;
      openingMessage?: string;
    };

    if (!body.demandId || !body.supplierId || !body.unitPrice) {
      return NextResponse.json(
        { error: "Faltan datos obligatorios para cotizar." },
        { status: 400 },
      );
    }

    const result = await mutateStore((data) =>
      createOfferRecord(data, {
        demandId: body.demandId!,
        supplierId: body.supplierId!,
        stockStatus: body.stockStatus ?? "inmediato",
        availableQty: Number(body.availableQty ?? 1),
        unitPrice: Number(body.unitPrice),
        deliveryEta: body.deliveryEta ?? "En 24 hs",
        deliveryMethod: body.deliveryMethod ?? "Envío a domicilio",
        paymentMethod: body.paymentMethod ?? "Transferencia bancaria",
        warranty: body.warranty ?? "Garantía oficial",
        openingMessage: body.openingMessage ?? "",
      }),
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error al enviar cotización" },
      { status: 400 },
    );
  }
}
