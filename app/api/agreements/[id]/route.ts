import { NextResponse } from "next/server";
import { mutateStore, updateAgreementRecord } from "@/lib/store";
import type { AgreementStage } from "@/lib/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      stage?: AgreementStage;
      rating?: number;
      reviewNote?: string;
    };

    const agreement = await mutateStore((data) =>
      updateAgreementRecord(data, id, body),
    );
    return NextResponse.json(agreement);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error al actualizar acuerdo" },
      { status: 400 },
    );
  }
}
