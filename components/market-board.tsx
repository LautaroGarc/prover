"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CATEGORIES,
  URGENCY_LABELS,
  formatARS,
  formatRelativeTime,
} from "@/lib/format";
import type { Category, DemandStatus } from "@/lib/types";
import { useProver } from "./prover-provider";
import { DemandComposer } from "./demand-composer";
import {
  IconArrowRight,
  IconBroadcast,
  IconChat,
  IconCheck,
  IconClock,
  IconPin,
  IconPlus,
  IconStar,
} from "./icons";

export function MarketBoard() {
  const { store, loading, error, activeSupplier } = useProver();
  const [composerOpen, setComposerOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<Category | "todas">("todas");
  const [statusFilter, setStatusFilter] = useState<DemandStatus | "todas">("todas");
  const [query, setQuery] = useState("");

  const demands = useMemo(() => {
    if (!store) return [];
    return store.demands.filter((d) => {
      if (categoryFilter !== "todas" && d.category !== categoryFilter) return false;
      if (statusFilter !== "todas" && d.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${d.title} ${d.description} ${d.zone} ${d.code}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [store, categoryFilter, statusFilter, query]);

  if (loading && !store) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-sm text-ink-soft">Cargando mesa de demandas...</p>
      </main>
    );
  }

  if (error || !store) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p role="alert" className="text-sm font-medium text-accent">
          {error ?? "No se pudo iniciar Prover."}
        </p>
      </main>
    );
  }

  const activeDemandsCount = store.demands.filter(
    (d) => d.status !== "acordada",
  ).length;
  const activeOffersCount = store.offers.filter((o) => o.status === "activa").length;
  const closedDealsVolume = store.agreements.reduce(
    (acc, a) => acc + a.totalPrice,
    0,
  );

  const matchingForSupplier = activeSupplier
    ? store.demands.filter(
        (d) =>
          d.status !== "acordada" &&
          activeSupplier.categories.includes(d.category),
      ).length
    : 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-5 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          {activeSupplier ? (
            <>
              <h1 className="text-[28px] font-bold leading-tight tracking-tight sm:text-[32px]">
                Bandeja de demandas para {activeSupplier.name}
              </h1>
              <p className="mt-2 text-[15px] text-ink-soft">
                Tenés{" "}
                <strong className="font-semibold text-ink">
                  {matchingForSupplier} pedidos abiertos
                </strong>{" "}
                en tus rubros ({activeSupplier.categories.join(", ")}). Confirmá stock real, enviá cotización y cerrá la venta en la misma sala.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-[28px] font-bold leading-tight tracking-tight sm:text-[32px]">
                Pedí lo que buscás y dejá que te escriban quienes tienen stock
              </h1>
              <p className="mt-2 max-w-[56ch] text-[15px] text-ink-soft">
                Publicás una necesidad una sola vez. Prover la difunde a proveedores verificados, comparás ofertas con disponibilidad real, negociás por chat y sellás el acuerdo sin salir de la app.
              </p>
            </>
          )}
        </div>

        <div className="shrink-0">
          {activeSupplier ? (
            <div className="flex items-center gap-3 rounded-lg border border-line bg-card px-4 py-3 text-sm">
              <div>
                <div className="font-semibold text-ink">{activeSupplier.zone}</div>
                <div className="mt-0.5 flex items-center gap-2 text-[13px] text-ink-soft">
                  <span className="inline-flex items-center gap-1 font-medium text-ink">
                    <IconStar className="h-3.5 w-3.5 text-urgent" />
                    {activeSupplier.rating.toFixed(1)}
                  </span>
                  <span>·</span>
                  <span>{activeSupplier.reviewCount} ventas</span>
                  <span>·</span>
                  <span>Resp. {activeSupplier.responseMinutes} min</span>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setComposerOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
            >
              <IconPlus className="h-4 w-4" />
              {composerOpen ? "Cerrar formulario" : "Publicar búsqueda"}
            </button>
          )}
        </div>
      </div>

      {composerOpen && !activeSupplier ? (
        <DemandComposer onClose={() => setComposerOpen(false)} />
      ) : null}

      <section
        aria-label="Indicadores en vivo"
        className="mb-8 grid grid-cols-2 divide-y divide-line rounded-lg border border-line bg-card sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="px-5 py-4">
          <div className="text-[13px] font-medium text-ink-soft">
            Demandas activas
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">
            {activeDemandsCount}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-[13px] font-medium text-ink-soft">
            Cotizaciones con stock
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-stock">
            {activeOffersCount}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-[13px] font-medium text-ink-soft">
            Proveedores en red
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">
            {store.suppliers.length}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-[13px] font-medium text-ink-soft">
            Volumen acordado
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">
            {formatARS(closedDealsVolume)}
          </div>
        </div>
      </section>

      <section aria-labelledby="feed-heading">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="feed-heading" className="text-xl font-bold">
            {activeSupplier
              ? "Pedidos recibidos en la red"
              : "Búsquedas publicadas"}
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="search-demands" className="sr-only">
              Buscar por producto o zona
            </label>
            <input
              id="search-demands"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar producto o zona..."
              className="w-full rounded-md border border-line-strong bg-card px-3 py-1.5 text-sm text-ink placeholder:text-ink-soft focus:border-accent focus:outline-none sm:w-52"
            />

            <label htmlFor="filter-category" className="sr-only">
              Filtrar por rubro
            </label>
            <select
              id="filter-category"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as Category | "todas")
              }
              className="rounded-md border border-line-strong bg-card px-3 py-1.5 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="todas">Todos los rubros</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label htmlFor="filter-status" className="sr-only">
              Filtrar por estado
            </label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as DemandStatus | "todas")
              }
              className="rounded-md border border-line-strong bg-card px-3 py-1.5 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="todas">Todos los estados</option>
              <option value="abierta">Esperando stock</option>
              <option value="en-negociacion">En negociación</option>
              <option value="acordada">Acordada</option>
            </select>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-line bg-card divide-y divide-line">
          {demands.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-ink">
                No hay búsquedas que coincidan con los filtros actuales.
              </p>
              <p className="mt-1 text-sm text-ink-soft">
                Probá limpiar el filtro o publicar una nueva demanda.
              </p>
            </div>
          ) : (
            demands.map((demand) => {
              const demandOffers = store.offers.filter(
                (o) => o.demandId === demand.id,
              );
              const bestOffer =
                demandOffers.length > 0
                  ? [...demandOffers].sort(
                      (a, b) => a.totalPrice - b.totalPrice,
                    )[0]
                  : null;
              const myOffer = activeSupplier
                ? demandOffers.find((o) => o.supplierId === activeSupplier.id)
                : null;
              const supplierMatchesCategory = activeSupplier
                ? activeSupplier.categories.includes(demand.category)
                : false;

              return (
                <article
                  key={demand.id}
                  className="flex flex-col gap-4 p-5 hover:bg-canvas/60 transition-colors lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[13px]">
                      <span className="font-mono font-medium text-ink-soft">
                        {demand.code}
                      </span>
                      <span className="text-line-strong">·</span>
                      <span className="font-medium text-ink-soft">
                        {demand.category}
                      </span>
                      {demand.status === "acordada" ? (
                        <span className="inline-flex items-center gap-1 rounded bg-stock-bg px-2 py-0.5 font-medium text-stock-ink">
                          <IconCheck className="h-3.5 w-3.5" />
                          Acuerdo sellado
                        </span>
                      ) : demand.urgency === "hoy" ? (
                        <span className="inline-flex items-center gap-1 rounded bg-urgent-bg px-2 py-0.5 font-medium text-urgent">
                          <IconClock className="h-3.5 w-3.5" />
                          {URGENCY_LABELS[demand.urgency]}
                        </span>
                      ) : (
                        <span className="rounded bg-muted px-2 py-0.5 font-medium text-ink-soft">
                          {URGENCY_LABELS[demand.urgency]}
                        </span>
                      )}

                      {activeSupplier && supplierMatchesCategory && demand.status !== "acordada" ? (
                        <span className="rounded bg-stock-bg px-2 py-0.5 font-medium text-stock-ink">
                          Coincide con tu rubro
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-1.5 text-lg font-bold leading-snug text-ink">
                      <Link
                        href={`/demandas/${demand.id}`}
                        className="hover:text-accent transition-colors"
                      >
                        {demand.title}
                      </Link>
                    </h3>

                    <p className="mt-1 max-w-[56ch] text-sm text-ink-soft line-clamp-2">
                      {demand.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-soft">
                      <span className="inline-flex items-center gap-1.5">
                        <IconPin className="h-3.5 w-3.5" />
                        {demand.zone}
                      </span>
                      <span className="font-mono tabular-nums text-ink">
                        {demand.quantity} {demand.unit}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <IconBroadcast className="h-3.5 w-3.5" />
                        Difundida a {demand.broadcastCount} proveedores
                      </span>
                      <span>{formatRelativeTime(demand.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4 lg:w-72 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                    <div className="text-left lg:text-right">
                      <div className="text-[13px] text-ink-soft">
                        Tope comprador:{" "}
                        <span className="font-mono font-medium tabular-nums text-ink">
                          {formatARS(demand.maxBudgetTotal)}
                        </span>
                      </div>
                      {bestOffer ? (
                        <div className="mt-0.5 text-sm font-semibold text-stock">
                          Mejor oferta:{" "}
                          <span className="font-mono tabular-nums">
                            {formatARS(bestOffer.totalPrice)}
                          </span>
                          <span className="ml-1.5 font-normal text-ink-soft">
                            ({demandOffers.length}{" "}
                            {demandOffers.length === 1 ? "cotización" : "cotizaciones"})
                          </span>
                        </div>
                      ) : (
                        <div className="mt-0.5 text-sm text-ink-soft">
                          Sin cotizaciones todavía
                        </div>
                      )}
                    </div>

                    <Link
                      href={`/demandas/${demand.id}`}
                      className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                        demand.status === "acordada"
                          ? "bg-muted text-ink hover:bg-line"
                          : activeSupplier && !myOffer
                            ? "bg-accent text-white hover:bg-accent-hover"
                            : "bg-ink text-card hover:bg-ink/90"
                      }`}
                    >
                      {demand.status === "acordada" ? (
                        <>
                          Ver acuerdo
                          <IconArrowRight className="h-4 w-4" />
                        </>
                      ) : activeSupplier ? (
                        myOffer ? (
                          <>
                            <IconChat className="h-4 w-4" />
                            Seguir negociación
                          </>
                        ) : (
                          <>
                            Confirmar stock y cotizar
                            <IconArrowRight className="h-4 w-4" />
                          </>
                        )
                      ) : (
                        <>
                          Abrir sala ({demandOffers.length})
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
