import { NextResponse } from "next/server";
import { mutateStore, simulateSupplierResponses } from "@/lib/store";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const offers = await mutateStore((data) =>
      simulateSupplierResponses(data, id),
    );
    return NextResponse.json({ offers }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error al simular ofertas" },
      { status: 400 },
    );
  }
}
