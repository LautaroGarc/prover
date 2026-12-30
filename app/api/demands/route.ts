import { NextResponse } from "next/server";
import { createDemandRecord, mutateStore } from "@/lib/store";
import type { Category, Urgency } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      category?: Category;
      quantity?: number;
      unit?: string;
      maxBudgetTotal?: number;
      zone?: string;
      urgency?: Urgency;
      condition?: "nuevo" | "indistinto";
    };

    if (!body.title?.trim() || !body.category || !body.zone?.trim()) {
      return NextResponse.json(
        { error: "Completá título, rubro y zona para difundir tu búsqueda." },
        { status: 400 },
      );
    }

    const demand = await mutateStore((data) =>
      createDemandRecord(data, {
        title: body.title!,
        description: body.description ?? "",
        category: body.category!,
        quantity: Number(body.quantity ?? 1),
        unit: body.unit ?? "unidades",
        maxBudgetTotal: Number(body.maxBudgetTotal ?? 100000),
        zone: body.zone!,
        urgency: body.urgency ?? "48hs",
        condition: body.condition ?? "nuevo",
      }),
    );

    return NextResponse.json(demand, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error al publicar demanda" },
      { status: 400 },
    );
  }
}
