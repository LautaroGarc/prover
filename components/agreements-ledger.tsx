"use client";

import Link from "next/link";
import { STAGE_LABELS, formatARS, formatShortDate } from "@/lib/format";
import { useProver } from "./prover-provider";
import { IconArrowRight, IconCheck, IconDocument, IconStar } from "./icons";

export function AgreementsLedger() {
  const { store, loading, error } = useProver();

  if (loading && !store) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-sm text-ink-soft">Cargando registro de acuerdos...</p>
      </main>
    );
  }

  if (error || !store) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p role="alert" className="text-sm font-medium text-accent">
          {error ?? "No se pudieron cargar los acuerdos."}
        </p>
      </main>
    );
  }

  const totalVolume = store.agreements.reduce((sum, a) => sum + a.totalPrice, 0);
  const deliveredCount = store.agreements.filter(
    (a) => a.stage === "entregado",
  ).length;
  const totalSavings = store.agreements.reduce((sum, a) => {
    const d = store.demands.find((item) => item.id === a.demandId);
    if (!d) return sum;
    return sum + Math.max(0, d.maxBudgetTotal - a.totalPrice);
  }, 0);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-7 max-w-2xl">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight sm:text-[32px]">
          Acuerdos sellados y órdenes de compra
        </h1>
        <p className="mt-2 text-[15px] text-ink-soft">
          Cada operación cerrada en Prover deja precio, cantidad, plazo de entrega, garantía y seguimiento verificables para comprador y proveedor.
        </p>
      </div>

      <section
        aria-label="Resumen de acuerdos"
        className="mb-8 grid grid-cols-1 divide-y divide-line rounded-lg border border-line bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        <div className="px-5 py-4">
          <div className="text-[13px] font-medium text-ink-soft">
            Volumen acordado
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">
            {formatARS(totalVolume)}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-[13px] font-medium text-ink-soft">
            Ahorro sobre presupuestos tope
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-stock">
            {formatARS(totalSavings)}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-[13px] font-medium text-ink-soft">
            Entregas completadas
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">
            {deliveredCount} / {store.agreements.length}
          </div>
        </div>
      </section>

      <section aria-labelledby="ledger-heading">
        <h2 id="ledger-heading" className="mb-4 text-xl font-bold">
          Historial operativo
        </h2>

        <div className="overflow-hidden rounded-lg border border-line bg-card divide-y divide-line">
          {store.agreements.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-ink">
                Todavía no hay acuerdos sellados.
              </p>
              <Link
                href="/"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
              >
                Ir al mercado en vivo
                <IconArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            store.agreements.map((agr) => {
              const supplier = store.suppliers.find(
                (s) => s.id === agr.supplierId,
              );
              return (
                <article
                  key={agr.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-ink">
                        <IconDocument className="h-4 w-4 text-stock" />
                        {agr.code}
                      </span>
                      <span className="rounded bg-stock-bg px-2 py-0.5 font-medium text-stock-ink">
                        {STAGE_LABELS[agr.stage]}
                      </span>
                      {agr.rating ? (
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-urgent">
                          <IconStar className="h-3.5 w-3.5" />
                          {agr.rating}/5
                        </span>
                      ) : null}
                      <span className="text-ink-soft">
                        {formatShortDate(agr.createdAt)}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-lg font-bold text-ink">
                      {agr.itemTitle}
                    </h3>

                    <p className="mt-1 text-sm text-ink-soft">
                      Proveedor:{" "}
                      <strong className="font-medium text-ink">
                        {supplier?.name ?? "Proveedor"}
                      </strong>{" "}
                      · {agr.quantity} {agr.unit} · {agr.paymentMethod} ·{" "}
                      {agr.deliveryEta}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="font-mono text-xl font-bold tabular-nums text-ink">
                      {formatARS(agr.totalPrice)}
                    </div>
                    <Link
                      href={`/demandas/${agr.demandId}`}
                      className="inline-flex items-center gap-1.5 rounded-md bg-ink px-3.5 py-2 text-sm font-semibold text-card hover:bg-ink/90 transition-colors"
                    >
                      {agr.stage === "entregado" ? (
                        <>
                          <IconCheck className="h-4 w-4" />
                          Ver comprobante
                        </>
                      ) : (
                        <>
                          Gestionar entrega
                          <IconArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Link>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}
