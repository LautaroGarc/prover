"use client";

import { useState, type FormEvent } from "react";
import {
  STAGE_LABELS,
  STAGE_ORDER,
  formatARS,
  formatShortDate,
} from "@/lib/format";
import type {
  Agreement,
  AgreementStage,
  BuyerProfile,
  SupplierProfile,
} from "@/lib/types";
import { IconCheck, IconDocument, IconPrinter, IconStar } from "./icons";

const NEXT_STAGE_ACTION: Partial<
  Record<AgreementStage, { next: AgreementStage; label: string }>
> = {
  sellado: { next: "pago-confirmado", label: "Confirmar pago / seña" },
  "pago-confirmado": { next: "despachado", label: "Marcar despachado / listo" },
  despachado: { next: "entregado", label: "Confirmar entrega recibida" },
};

export function AgreementPanel({
  agreement,
  buyer,
  supplier,
  onUpdated,
}: {
  agreement: Agreement;
  buyer: BuyerProfile;
  supplier: SupplierProfile;
  onUpdated: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewNote, setReviewNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const currentIdx = STAGE_ORDER.indexOf(agreement.stage);
  const nextAction = NEXT_STAGE_ACTION[agreement.stage];

  async function advanceStage(next: AgreementStage) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/agreements/${agreement.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: next }),
      });
      if (!res.ok) throw new Error("No se pudo actualizar el estado del acuerdo.");
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setBusy(false);
    }
  }

  async function submitReview(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/agreements/${agreement.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, reviewNote }),
      });
      if (!res.ok) throw new Error("No se pudo guardar la calificación.");
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="agreement-heading"
      className="mb-8 overflow-hidden rounded-lg border border-line-strong bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 bg-stock-bg px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-stock text-white">
            <IconDocument className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="agreement-heading"
              className="text-lg font-bold text-stock-ink"
            >
              Acuerdo comercial sellado ·{" "}
              <span className="font-mono">{agreement.code}</span>
            </h2>
            <p className="text-[13px] text-stock-ink">
              Sellado el {formatShortDate(agreement.createdAt)} · Condiciones bloqueadas para ambas partes
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 rounded-md bg-card px-3.5 py-2 text-sm font-semibold text-ink hover:bg-muted transition-colors"
        >
          <IconPrinter className="h-4 w-4" />
          Imprimir orden
        </button>
      </div>

      <div className="grid gap-6 p-6 md:grid-cols-3">
        <div>
          <div className="text-[13px] font-medium text-ink-soft">Comprador</div>
          <div className="mt-1 font-semibold text-ink">{buyer.name}</div>
          <div className="text-sm text-ink-soft">{buyer.company}</div>
          <div className="text-[13px] text-ink-soft">{buyer.zone}</div>
        </div>

        <div>
          <div className="text-[13px] font-medium text-ink-soft">
            Proveedor adjudicado
          </div>
          <div className="mt-1 font-semibold text-ink">{supplier.name}</div>
          <div className="text-sm text-ink-soft">CUIT {supplier.cuit}</div>
          <div className="text-[13px] text-ink-soft">{supplier.zone}</div>
        </div>

        <div className="md:text-right">
          <div className="text-[13px] font-medium text-ink-soft">
            Total acordado
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink">
            {formatARS(agreement.totalPrice)}
          </div>
          <div className="text-[13px] text-ink-soft">
            {agreement.quantity} {agreement.unit} ×{" "}
            <span className="font-mono tabular-nums">
              {formatARS(agreement.unitPrice)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 border-t border-line bg-canvas/60 px-6 py-4 text-sm sm:grid-cols-3">
        <div>
          <span className="block text-[13px] text-ink-soft">Entrega acordada</span>
          <strong className="font-medium text-ink">
            {agreement.deliveryEta} · {agreement.deliveryMethod}
          </strong>
        </div>
        <div>
          <span className="block text-[13px] text-ink-soft">Medio de pago</span>
          <strong className="font-medium text-ink">{agreement.paymentMethod}</strong>
        </div>
        <div>
          <span className="block text-[13px] text-ink-soft">Garantía</span>
          <strong className="font-medium text-ink">{agreement.warranty}</strong>
        </div>
      </div>

      <div className="border-t border-line px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-base font-bold">Seguimiento de cumplimiento</h3>
          {nextAction ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void advanceStage(nextAction.next)}
              className="no-print inline-flex items-center gap-2 rounded-md bg-stock px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
            >
              <IconCheck className="h-4 w-4" />
              {busy ? "Actualizando..." : nextAction.label}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded bg-stock-bg px-3 py-1 text-sm font-semibold text-stock-ink">
              <IconCheck className="h-4 w-4" />
              Operación completada
            </span>
          )}
        </div>

        <ol className="mt-4 grid gap-3 sm:grid-cols-4">
          {STAGE_ORDER.map((stage, idx) => {
            const done = idx <= currentIdx;
            return (
              <li
                key={stage}
                className={`rounded-md px-3.5 py-2.5 text-sm ${
                  done
                    ? "bg-stock-bg text-stock-ink font-semibold"
                    : "bg-muted text-ink-soft"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[13px] ${
                      done ? "bg-stock text-white" : "bg-line text-ink-soft"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{STAGE_LABELS[stage]}</span>
                </div>
              </li>
            );
          })}
        </ol>

        {error ? (
          <p role="alert" className="mt-3 text-sm font-medium text-accent">
            {error}
          </p>
        ) : null}

        {agreement.stage === "entregado" ? (
          <div className="no-print mt-5 border-t border-line pt-5">
            {agreement.rating ? (
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="font-semibold text-ink">
                  Calificación registrada:
                </span>
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-urgent">
                  <IconStar className="h-4 w-4" />
                  {agreement.rating}/5
                </span>
                {agreement.reviewNote ? (
                  <span className="text-ink-soft">
                    &ldquo;{agreement.reviewNote}&rdquo;
                  </span>
                ) : null}
              </div>
            ) : (
              <form
                onSubmit={submitReview}
                className="flex flex-col gap-3 sm:flex-row sm:items-end"
              >
                <div>
                  <label
                    htmlFor="rating-select"
                    className="block text-sm font-medium text-ink"
                  >
                    Calificá al proveedor
                  </label>
                  <select
                    id="rating-select"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="mt-1 rounded-md border border-line-strong bg-card px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    <option value={5}>5 estrellas · Cumplió en tiempo y stock</option>
                    <option value={4}>4 estrellas · Muy buena operación</option>
                    <option value={3}>3 estrellas · Aceptable</option>
                    <option value={2}>2 estrellas · Con demoras</option>
                    <option value={1}>1 estrella · Incumplimiento</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label
                    htmlFor="review-note"
                    className="block text-sm font-medium text-ink"
                  >
                    Comentario breve (opcional)
                  </label>
                  <input
                    id="review-note"
                    type="text"
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder="Ej: Llegó antes de horario con factura A perfecta"
                    className="mt-1 w-full rounded-md border border-line-strong bg-card px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-card hover:bg-ink/90 disabled:opacity-60 transition-colors"
                >
                  Guardar calificación
                </button>
              </form>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
