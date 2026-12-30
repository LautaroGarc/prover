import { NextResponse } from "next/server";
import { mutateStore, sealAgreementRecord } from "@/lib/store";
import type { DealProposal } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      offerId?: string;
      proposal?: DealProposal;
    };

    if (!body.offerId) {
      return NextResponse.json(
        { error: "Se requiere una oferta para sellar el acuerdo." },
        { status: 400 },
      );
    }

    const agreement = await mutateStore((data) =>
      sealAgreementRecord(data, {
        offerId: body.offerId!,
        proposal: body.proposal,
      }),
    );

    return NextResponse.json(agreement, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error al sellar acuerdo" },
      { status: 400 },
    );
  }
}
