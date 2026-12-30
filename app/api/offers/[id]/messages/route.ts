import { NextResponse } from "next/server";
import { addChatMessageRecord, mutateStore } from "@/lib/store";
import type { DealProposal } from "@/lib/types";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      senderRole?: "buyer" | "supplier";
      kind?: "text" | "proposal";
      body?: string;
      proposal?: DealProposal;
    };

    if (!body.senderRole || !body.body?.trim()) {
      return NextResponse.json(
        { error: "Escribí un mensaje antes de enviar." },
        { status: 400 },
      );
    }

    const message = await mutateStore((data) =>
      addChatMessageRecord(data, {
        offerId: id,
        senderRole: body.senderRole!,
        kind: body.kind ?? "text",
        body: body.body!,
        proposal: body.proposal,
      }),
    );

    return NextResponse.json(message, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error al enviar mensaje" },
      { status: 400 },
    );
  }
}
