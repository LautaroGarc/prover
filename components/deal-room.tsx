"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  PAYMENT_METHODS,
  STOCK_LABELS,
  URGENCY_LABELS,
  formatARS,
  formatRelativeTime,
} from "@/lib/format";
import type { DealProposal, PaymentMethod, StockStatus } from "@/lib/types";
import { useProver } from "./prover-provider";
import { AgreementPanel } from "./agreement-panel";
import {
  IconArrowLeft,
  IconBox,
  IconBroadcast,
  IconChat,
  IconCheck,
  IconClock,
  IconPin,
  IconStar,
} from "./icons";

export function DealRoom() {
  const params = useParams<{ id: string }>();
  const demandId = params?.id ?? "";
  const { store, loading, error, activeSupplier, setActiveRole, refresh } =
    useProver();

  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [chatBody, setChatBody] = useState("");
  const [proposalMode, setProposalMode] = useState(false);
  const [propUnitPrice, setPropUnitPrice] = useState("");
  const [propQty, setPropQty] = useState("");
  const [propEta, setPropEta] = useState("");
  const [propMethod, setPropMethod] = useState("");
  const [propPayment, setPropPayment] = useState<PaymentMethod>(
    "Transferencia bancaria",
  );
  const [propWarranty, setPropWarranty] = useState("");
  const [propNotes, setPropNotes] = useState("");

  // Supplier quote form state
  const [qStockStatus, setQStockStatus] = useState<StockStatus>("inmediato");
  const [qUnitPrice, setQUnitPrice] = useState("");
  const [qAvailableQty, setQAvailableQty] = useState("");
  const [qEta, setQEta] = useState("Hoy antes de las 18 hs");
  const [qDelivery, setQDelivery] = useState("Flete propio sin cargo");
  const [qPayment, setQPayment] = useState<PaymentMethod>(
    "Transferencia bancaria",
  );
  const [qWarranty, setQWarranty] = useState(
    "Factura A/B + garantía oficial de fábrica",
  );
  const [qMessage, setQMessage] = useState("");

  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const demand = store?.demands.find((d) => d.id === demandId) ?? null;

  const offers = useMemo(() => {
    if (!store || !demand) return [];
    const list = store.offers.filter((o) => o.demandId === demand.id);
    if (activeSupplier) {
      return list.filter((o) => o.supplierId === activeSupplier.id);
    }
    return [...list].sort((a, b) => a.totalPrice - b.totalPrice);
  }, [store, demand, activeSupplier]);

  const effectiveOfferId = useMemo(() => {
    if (selectedOfferId && offers.some((o) => o.id === selectedOfferId)) {
      return selectedOfferId;
    }
    return offers[0]?.id ?? null;
  }, [offers, selectedOfferId]);

  const activeOffer = offers.find((o) => o.id === effectiveOfferId) ?? null;

  const activeMessages = useMemo(() => {
    if (!store || !activeOffer) return [];
    return store.messages.filter((m) => m.offerId === activeOffer.id);
  }, [store, activeOffer]);

  const agreement = useMemo(() => {
    if (!store || !demand) return null;
    return store.agreements.find((a) => a.demandId === demand.id) ?? null;
  }, [store, demand]);

  function openProposalEditor() {
    if (!activeOffer || !demand) return;
    setPropUnitPrice(String(activeOffer.unitPrice));
    setPropQty(String(Math.min(activeOffer.availableQty, demand.quantity)));
    setPropEta(activeOffer.deliveryEta);
    setPropMethod(activeOffer.deliveryMethod);
    setPropPayment(activeOffer.paymentMethod);
    setPropWarranty(activeOffer.warranty);
    setPropNotes("");
    setProposalMode(true);
  }

  async function handleSimulateOffers() {
    if (!demand) return;
    setActionBusy(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/demands/${demand.id}/simulate`, {
        method: "POST",
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(payload.error ?? "No se pudieron simular ofertas.");
      await refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setActionBusy(false);
    }
  }

  async function handleSubmitOffer(e: FormEvent) {
    e.preventDefault();
    if (!demand || !activeSupplier) return;
    setActionBusy(true);
    setActionError(null);
    try {
      const suggestedUnit = Math.max(
        1000,
        Math.round(demand.maxBudgetTotal / Math.max(1, demand.quantity)),
      );
      const unitPrice = Number(qUnitPrice || suggestedUnit);
      const availableQty = Number(qAvailableQty || demand.quantity);

      const res = await fetch("/api/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          demandId: demand.id,
          supplierId: activeSupplier.id,
          stockStatus: qStockStatus,
          availableQty,
          unitPrice,
          deliveryEta: qEta,
          deliveryMethod: qDelivery,
          paymentMethod: qPayment,
          warranty: qWarranty,
          openingMessage: qMessage,
        }),
      });
      const payload = (await res.json()) as {
        offer?: { id: string };
        error?: string;
      };
      if (!res.ok) throw new Error(payload.error ?? "Error al enviar cotización");
      setQMessage("");
      await refresh();
      if (payload.offer?.id) setSelectedOfferId(payload.offer.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setActionBusy(false);
    }
  }

  async function handleSendMessage(e: FormEvent) {
    e.preventDefault();
    if (!activeOffer) return;
    const trimmed = chatBody.trim();
    if (!trimmed && !proposalMode) return;

    setActionBusy(true);
    setActionError(null);
    try {
      const senderRole = activeSupplier ? "supplier" : "buyer";
      let proposal: DealProposal | undefined;
      if (proposalMode) {
        const unitPrice = Number(propUnitPrice);
        const qty = Number(propQty);
        proposal = {
          unitPrice,
          quantity: qty,
          totalPrice: unitPrice * qty,
          deliveryEta: propEta,
          deliveryMethod: propMethod,
          paymentMethod: propPayment,
          warranty: propWarranty,
          notes: propNotes.trim() || undefined,
        };
      }

      const res = await fetch(`/api/offers/${activeOffer.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderRole,
          kind: proposalMode ? "proposal" : "text",
          body:
            trimmed ||
            `Envío propuesta formal por ${formatARS(proposal?.totalPrice ?? activeOffer.totalPrice)}.`,
          proposal,
        }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(payload.error ?? "No se pudo enviar el mensaje");
      setChatBody("");
      setProposalMode(false);
      await refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setActionBusy(false);
    }
  }

  async function handleSealAgreement(offerId: string, proposal?: DealProposal) {
    setActionBusy(true);
    setActionError(null);
    try {
      const res = await fetch("/api/agreements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerId, proposal }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(payload.error ?? "No se pudo sellar el acuerdo");
      await refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setActionBusy(false);
    }
  }

  if (loading && !store) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-sm text-ink-soft">Abriendo sala de operación...</p>
      </main>
    );
  }

  if (error || !store || !demand) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-base font-semibold text-ink">
          No encontramos esta búsqueda.
        </p>
        <Link
          href="/"
          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
        >
          <IconArrowLeft className="h-4 w-4" />
          Volver al mercado en vivo
        </Link>
      </main>
    );
  }

  const allDemandOffersCount = store.offers.filter(
    (o) => o.demandId === demand.id,
  ).length;
  const agreementSupplier = agreement
    ? store.suppliers.find((s) => s.id === agreement.supplierId) ?? null
    : null;
  const activeOfferSupplier = activeOffer
    ? store.suppliers.find((s) => s.id === activeOffer.supplierId) ?? null
    : null;

  const suggestedUnit = Math.max(
    1000,
    Math.round((demand.maxBudgetTotal * 0.95) / Math.max(1, demand.quantity)),
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink transition-colors"
        >
          <IconArrowLeft className="h-4 w-4" />
          Volver al mercado en vivo
        </Link>

        <div className="flex items-center gap-2 text-[13px] text-ink-soft">
          <span>Vista activa:</span>
          <strong className="font-semibold text-ink">
            {activeSupplier ? `Proveedor (${activeSupplier.name})` : `Comprador (${store.buyer.name})`}
          </strong>
        </div>
      </div>

      <section className="mb-7 rounded-lg border border-line bg-card p-6">
        <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
          <span className="font-mono font-medium text-ink-soft">
            {demand.code}
          </span>
          <span className="text-line-strong">·</span>
          <span className="font-medium text-ink-soft">{demand.category}</span>
          <span className="text-line-strong">·</span>
          {demand.status === "acordada" ? (
            <span className="inline-flex items-center gap-1 rounded bg-stock-bg px-2.5 py-0.5 font-semibold text-stock-ink">
              <IconCheck className="h-3.5 w-3.5" />
              Acordada
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded bg-urgent-bg px-2.5 py-0.5 font-semibold text-urgent">
              <IconClock className="h-3.5 w-3.5" />
              {URGENCY_LABELS[demand.urgency]}
            </span>
          )}
          <span className="ml-auto text-[13px] text-ink-soft">
            Publicada {formatRelativeTime(demand.createdAt)}
          </span>
        </div>

        <h1 className="mt-2.5 text-2xl font-bold leading-snug sm:text-[28px]">
          {demand.title}
        </h1>
        <p className="mt-2 max-w-[58ch] text-[15px] text-ink-soft">
          {demand.description}
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-[13px] text-ink-soft">Cantidad solicitada</dt>
            <dd className="mt-0.5 font-mono font-semibold tabular-nums text-ink">
              {demand.quantity} {demand.unit}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink-soft">Presupuesto tope</dt>
            <dd className="mt-0.5 font-mono font-semibold tabular-nums text-ink">
              {formatARS(demand.maxBudgetTotal)}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink-soft">Zona de entrega</dt>
            <dd className="mt-0.5 inline-flex items-center gap-1 font-medium text-ink">
              <IconPin className="h-4 w-4 text-ink-soft" />
              {demand.zone}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink-soft">Difusión en red</dt>
            <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-ink">
              <IconBroadcast className="h-4 w-4 text-accent" />
              {demand.broadcastCount} proveedores · {allDemandOffersCount} respuestas
            </dd>
          </div>
        </dl>
      </section>

      {agreement && agreementSupplier ? (
        <AgreementPanel
          agreement={agreement}
          buyer={store.buyer}
          supplier={agreementSupplier}
          onUpdated={refresh}
        />
      ) : null}

      {actionError ? (
        <div
          role="alert"
          className="mb-6 rounded-md bg-urgent-bg px-4 py-3 text-sm font-medium text-urgent"
        >
          {actionError}
        </div>
      ) : null}

      <div className="no-print grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="offers-column-heading"
          className="lg:col-span-5"
        >
          {activeSupplier ? (
            <div className="rounded-lg border border-line bg-card p-5">
              <h2 id="offers-column-heading" className="text-lg font-bold">
                Tu oferta como {activeSupplier.name}
              </h2>

              {activeOffer ? (
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-md bg-stock-bg px-3.5 py-2.5 text-stock-ink">
                    <span className="font-semibold">
                      {STOCK_LABELS[activeOffer.stockStatus]}
                    </span>
                    <span className="font-mono text-base font-bold tabular-nums">
                      {formatARS(activeOffer.totalPrice)}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-ink-soft">
                    <p>
                      <strong className="font-medium text-ink">Entrega:</strong>{" "}
                      {activeOffer.deliveryEta} · {activeOffer.deliveryMethod}
                    </p>
                    <p>
                      <strong className="font-medium text-ink">Pago:</strong>{" "}
                      {activeOffer.paymentMethod}
                    </p>
                    <p>
                      <strong className="font-medium text-ink">Garantía:</strong>{" "}
                      {activeOffer.warranty}
                    </p>
                  </div>
                  <p className="border-t border-line pt-3 text-[13px] text-ink-soft">
                    Seguí la conversación con {store.buyer.name} en el panel derecho. Si ajustan precio o envío, enviá una propuesta formal para sellar el acuerdo.
                  </p>
                </div>
              ) : demand.status === "acordada" ? (
                <p className="mt-3 text-sm text-ink-soft">
                  Esta demanda ya cerró acuerdo con otro proveedor.
                </p>
              ) : (
                <form onSubmit={handleSubmitOffer} className="mt-4 space-y-3.5">
                  <p className="text-sm text-ink-soft">
                    Confirmá stock real y enviá tu precio directo al comprador para abrir el chat de cierre.
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="q-stock"
                        className="block text-[13px] font-medium text-ink"
                      >
                        Disponibilidad
                      </label>
                      <select
                        id="q-stock"
                        value={qStockStatus}
                        onChange={(e) =>
                          setQStockStatus(e.target.value as StockStatus)
                        }
                        className="mt-1 w-full rounded-md border border-line-strong bg-card px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                      >
                        <option value="inmediato">Stock inmediato</option>
                        <option value="24hs">Stock en 24 hs</option>
                        <option value="a-pedido">A pedido (72 hs)</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="q-qty"
                        className="block text-[13px] font-medium text-ink"
                      >
                        Stock ({demand.unit})
                      </label>
                      <input
                        id="q-qty"
                        type="number"
                        min={1}
                        required
                        value={qAvailableQty || String(demand.quantity)}
                        onChange={(e) => setQAvailableQty(e.target.value)}
                        className="mt-1 w-full rounded-md border border-line-strong bg-card px-3 py-2 font-mono text-sm tabular-nums text-ink focus:border-accent focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="q-unit-price"
                      className="block text-[13px] font-medium text-ink"
                    >
                      Precio unitario (ARS)
                    </label>
                    <input
                      id="q-unit-price"
                      type="number"
                      min={100}
                      step={100}
                      required
                      placeholder={String(suggestedUnit)}
                      value={qUnitPrice}
                      onChange={(e) => setQUnitPrice(e.target.value)}
                      className="mt-1 w-full rounded-md border border-line-strong bg-card px-3 py-2 font-mono text-sm tabular-nums text-ink focus:border-accent focus:outline-none"
                    />
                    <p className="mt-1 text-[13px] text-ink-soft">
                      Total estimado:{" "}
                      <strong className="font-mono tabular-nums text-ink">
                        {formatARS(
                          Number(qUnitPrice || suggestedUnit) *
                            Math.min(
                              Number(qAvailableQty || demand.quantity),
                              demand.quantity,
                            ),
                        )}
                      </strong>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="q-eta"
                        className="block text-[13px] font-medium text-ink"
                      >
                        Plazo de entrega
                      </label>
                      <input
                        id="q-eta"
                        type="text"
                        required
                        value={qEta}
                        onChange={(e) => setQEta(e.target.value)}
                        className="mt-1 w-full rounded-md border border-line-strong bg-card px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="q-payment"
                        className="block text-[13px] font-medium text-ink"
                      >
                        Medio de pago
                      </label>
                      <select
                        id="q-payment"
                        value={qPayment}
                        onChange={(e) =>
                          setQPayment(e.target.value as PaymentMethod)
                        }
                        className="mt-1 w-full rounded-md border border-line-strong bg-card px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                      >
                        {PAYMENT_METHODS.map((pm) => (
                          <option key={pm} value={pm}>
                            {pm}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="q-delivery"
                      className="block text-[13px] font-medium text-ink"
                    >
                      Modalidad de entrega
                    </label>
                    <input
                      id="q-delivery"
                      type="text"
                      required
                      value={qDelivery}
                      onChange={(e) => setQDelivery(e.target.value)}
                      className="mt-1 w-full rounded-md border border-line-strong bg-card px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="q-warranty"
                      className="block text-[13px] font-medium text-ink"
                    >
                      Garantía y facturación
                    </label>
                    <input
                      id="q-warranty"
                      type="text"
                      required
                      value={qWarranty}
                      onChange={(e) => setQWarranty(e.target.value)}
                      className="mt-1 w-full rounded-md border border-line-strong bg-card px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="q-msg"
                      className="block text-[13px] font-medium text-ink"
                    >
                      Mensaje inicial al comprador
                    </label>
                    <textarea
                      id="q-msg"
                      rows={2}
                      required
                      value={qMessage}
                      onChange={(e) => setQMessage(e.target.value)}
                      placeholder="Detallá marca disponible en depósito y horario de entrega."
                      className="mt-1 w-full rounded-md border border-line-strong bg-card px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={actionBusy}
                    className="w-full rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60 transition-colors"
                  >
                    {actionBusy
                      ? "Enviando cotización..."
                      : "Confirmar stock y cotizar"}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-line bg-card">
              <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-4">
                <h2 id="offers-column-heading" className="text-lg font-bold">
                  Proveedores con stock ({offers.length})
                </h2>
                <span className="text-[13px] text-ink-soft">
                  Ordenados por total
                </span>
              </div>

              {offers.length === 0 ? (
                <div className="p-6">
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <IconBox className="h-4 w-4 text-accent" />
                    Difusión activa en {demand.broadcastCount} proveedores
                  </div>
                  <p className="mt-1.5 text-sm text-ink-soft">
                    Todavía ningún proveedor respondió esta búsqueda. Podés cambiar el selector superior a un Proveedor para cotizar vos mismo, o simular la llegada de ofertas para probar el flujo completo.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleSimulateOffers()}
                      className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60 transition-colors"
                    >
                      {actionBusy
                        ? "Recibiendo ofertas..."
                        : "Simular ofertas con stock"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveRole(store.suppliers[0].id)}
                      className="rounded-md bg-muted px-3.5 py-2 text-sm font-medium text-ink hover:bg-line transition-colors"
                    >
                      Responder como proveedor
                    </button>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {offers.map((offer) => {
                    const supplier = store.suppliers.find(
                      (s) => s.id === offer.supplierId,
                    );
                    if (!supplier) return null;
                    const isSelected = offer.id === effectiveOfferId;
                    const savings = demand.maxBudgetTotal - offer.totalPrice;
                    const msgCount = store.messages.filter(
                      (m) => m.offerId === offer.id,
                    ).length;

                    return (
                      <button
                        key={offer.id}
                        type="button"
                        onClick={() => {
                          setSelectedOfferId(offer.id);
                          setProposalMode(false);
                        }}
                        className={`block w-full px-5 py-4 text-left transition-colors ${
                          isSelected ? "bg-muted/85" : "hover:bg-canvas/70"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-semibold text-ink">
                              {supplier.name}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[13px] text-ink-soft">
                              <span className="inline-flex items-center gap-1 font-medium text-ink">
                                <IconStar className="h-3.5 w-3.5 text-urgent" />
                                {supplier.rating.toFixed(1)}
                              </span>
                              <span>·</span>
                              <span>{supplier.zone}</span>
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="font-mono text-base font-bold tabular-nums text-ink">
                              {formatARS(offer.totalPrice)}
                            </div>
                            {savings > 0 ? (
                              <div className="text-[13px] font-medium text-stock">
                                {formatARS(savings)} bajo tope
                              </div>
                            ) : null}
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                          <span className="rounded bg-stock-bg px-2 py-0.5 font-medium text-stock-ink">
                            {STOCK_LABELS[offer.stockStatus]}
                          </span>
                          <span className="text-ink-soft">
                            {offer.deliveryEta} · {msgCount} mens.
                          </span>
                        </div>
                      </button>
                    );
                  })}

                  {demand.status !== "acordada" && offers.length < 3 ? (
                    <div className="bg-canvas/60 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[13px] text-ink-soft">
                        ¿Querés comparar más proveedores?
                      </span>
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => void handleSimulateOffers()}
                        className="text-[13px] font-semibold text-accent hover:underline disabled:opacity-60"
                      >
                        Simular nueva oferta
                      </button>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </section>

        <section
          aria-labelledby="chat-column-heading"
          className="lg:col-span-7"
        >
          <div className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-card">
            {activeOffer && activeOfferSupplier ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                  <div>
                    <h2 id="chat-column-heading" className="text-lg font-bold">
                      {activeSupplier
                        ? `Negociación con ${store.buyer.name}`
                        : `Chat directo con ${activeOfferSupplier.name}`}
                    </h2>
                    <p className="text-[13px] text-ink-soft">
                      Oferta actual:{" "}
                      <strong className="font-mono font-semibold tabular-nums text-ink">
                        {formatARS(activeOffer.totalPrice)}
                      </strong>{" "}
                      · {activeOffer.paymentMethod} · {activeOffer.deliveryEta}
                    </p>
                  </div>

                  {demand.status !== "acordada" ? (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleSealAgreement(activeOffer.id)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-stock px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
                    >
                      <IconCheck className="h-4 w-4" />
                      Aceptar y sellar acuerdo
                    </button>
                  ) : null}
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 max-h-[520px]">
                  {activeMessages.map((msg) => {
                    if (msg.kind === "system") {
                      return (
                        <div
                          key={msg.id}
                          className="rounded-md bg-stock-bg px-4 py-2.5 text-center text-sm font-medium text-stock-ink"
                        >
                          {msg.body}
                        </div>
                      );
                    }

                    const isOwn = activeSupplier
                      ? msg.senderRole === "supplier"
                      : msg.senderRole === "buyer";

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isOwn ? "items-end" : "items-start"
                        }`}
                      >
                        <div className="mb-1 flex items-center gap-2 text-[13px] text-ink-soft">
                          <span className="font-medium text-ink">
                            {msg.senderName}
                          </span>
                          <span>·</span>
                          <span>{formatRelativeTime(msg.createdAt)}</span>
                        </div>

                        <div
                          className={`max-w-[90%] rounded-lg px-4 py-3 text-sm ${
                            isOwn
                              ? "bg-ink text-card"
                              : "bg-muted text-ink"
                          }`}
                        >
                          <p className="leading-relaxed">{msg.body}</p>

                          {msg.kind === "proposal" && msg.proposal ? (
                            <div
                              className={`mt-3 rounded-md p-3.5 text-sm ${
                                isOwn
                                  ? "bg-card/10 text-card"
                                  : "bg-card text-ink"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3 pb-2 border-b border-current/15">
                                <span className="font-semibold">
                                  Propuesta formal de acuerdo
                                </span>
                                <span className="font-mono text-base font-bold tabular-nums">
                                  {formatARS(msg.proposal.totalPrice)}
                                </span>
                              </div>
                              <ul className="mt-2 space-y-1 text-[13px]">
                                <li>
                                  Cantidad: {msg.proposal.quantity} {demand.unit} (
                                  {formatARS(msg.proposal.unitPrice)} c/u)
                                </li>
                                <li>
                                  Entrega: {msg.proposal.deliveryEta} ·{" "}
                                  {msg.proposal.deliveryMethod}
                                </li>
                                <li>Pago: {msg.proposal.paymentMethod}</li>
                                <li>Garantía: {msg.proposal.warranty}</li>
                                {msg.proposal.notes ? (
                                  <li>Nota: {msg.proposal.notes}</li>
                                ) : null}
                              </ul>

                              {demand.status !== "acordada" ? (
                                <button
                                  type="button"
                                  disabled={actionBusy}
                                  onClick={() =>
                                    void handleSealAgreement(
                                      activeOffer.id,
                                      msg.proposal,
                                    )
                                  }
                                  className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-stock px-3.5 py-2 text-[13px] font-semibold text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
                                >
                                  <IconCheck className="h-3.5 w-3.5" />
                                  Sellar acuerdo con estas condiciones
                                </button>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {demand.status !== "acordada" ? (
                  <form
                    onSubmit={handleSendMessage}
                    className="border-t border-line bg-canvas/50 p-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-ink-soft">
                        Escribiendo como{" "}
                        <strong className="text-ink">
                          {activeSupplier ? activeSupplier.name : store.buyer.name}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          proposalMode
                            ? setProposalMode(false)
                            : openProposalEditor()
                        }
                        className="text-[13px] font-semibold text-accent hover:underline"
                      >
                        {proposalMode
                          ? "Volver a mensaje simple"
                          : "+ Armar contraoferta / propuesta"}
                      </button>
                    </div>

                    {proposalMode ? (
                      <div className="mb-3 grid gap-2.5 rounded-md bg-card p-3.5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="prop-unit"
                            className="block text-[13px] font-medium text-ink"
                          >
                            Precio unitario (ARS)
                          </label>
                          <input
                            id="prop-unit"
                            type="number"
                            min={100}
                            required
                            value={propUnitPrice}
                            onChange={(e) => setPropUnitPrice(e.target.value)}
                            className="mt-1 w-full rounded-md border border-line-strong px-3 py-1.5 font-mono text-sm tabular-nums text-ink focus:border-accent focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="prop-qty"
                            className="block text-[13px] font-medium text-ink"
                          >
                            Cantidad ({demand.unit})
                          </label>
                          <input
                            id="prop-qty"
                            type="number"
                            min={1}
                            required
                            value={propQty}
                            onChange={(e) => setPropQty(e.target.value)}
                            className="mt-1 w-full rounded-md border border-line-strong px-3 py-1.5 font-mono text-sm tabular-nums text-ink focus:border-accent focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="prop-eta"
                            className="block text-[13px] font-medium text-ink"
                          >
                            Plazo de entrega
                          </label>
                          <input
                            id="prop-eta"
                            type="text"
                            required
                            value={propEta}
                            onChange={(e) => setPropEta(e.target.value)}
                            className="mt-1 w-full rounded-md border border-line-strong px-3 py-1.5 text-sm text-ink focus:border-accent focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="prop-pay"
                            className="block text-[13px] font-medium text-ink"
                          >
                            Medio de pago
                          </label>
                          <select
                            id="prop-pay"
                            value={propPayment}
                            onChange={(e) =>
                              setPropPayment(e.target.value as PaymentMethod)
                            }
                            className="mt-1 w-full rounded-md border border-line-strong bg-card px-3 py-1.5 text-sm text-ink focus:border-accent focus:outline-none"
                          >
                            {PAYMENT_METHODS.map((pm) => (
                              <option key={pm} value={pm}>
                                {pm}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="prop-method"
                            className="block text-[13px] font-medium text-ink"
                          >
                            Dirección o retiro
                          </label>
                          <input
                            id="prop-method"
                            type="text"
                            required
                            value={propMethod}
                            onChange={(e) => setPropMethod(e.target.value)}
                            className="mt-1 w-full rounded-md border border-line-strong px-3 py-1.5 text-sm text-ink focus:border-accent focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="prop-notes"
                            className="block text-[13px] font-medium text-ink"
                          >
                            Condición adicional (opcional)
                          </label>
                          <input
                            id="prop-notes"
                            type="text"
                            value={propNotes}
                            onChange={(e) => setPropNotes(e.target.value)}
                            placeholder="Ej: Factura A enviada antes de transferir"
                            className="mt-1 w-full rounded-md border border-line-strong px-3 py-1.5 text-sm text-ink focus:border-accent focus:outline-none"
                          />
                        </div>
                      </div>
                    ) : null}

                    <div className="flex gap-2.5">
                      <label htmlFor="chat-input" className="sr-only">
                        Mensaje de negociación
                      </label>
                      <input
                        id="chat-input"
                        type="text"
                        value={chatBody}
                        onChange={(e) => setChatBody(e.target.value)}
                        placeholder={
                          proposalMode
                            ? "Agregá un comentario a tu propuesta..."
                            : "Consultá stock, marca, envío o negociá el precio..."
                        }
                        className="flex-1 rounded-md border border-line-strong bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft focus:border-accent focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={actionBusy}
                        className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60 transition-colors"
                      >
                        {proposalMode ? "Enviar propuesta" : "Enviar"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="border-t border-line bg-canvas/60 px-5 py-3.5 text-sm text-ink-soft">
                    El chat quedó archivado como respaldo del acuerdo sellado.
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted text-ink-soft">
                  <IconChat className="h-5 w-5" />
                </span>
                <h2
                  id="chat-column-heading"
                  className="mt-3 text-lg font-bold text-ink"
                >
                  {activeSupplier
                    ? "Enviá tu cotización para iniciar el chat"
                    : "Seleccioná un proveedor para negociar"}
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-ink-soft">
                  {activeSupplier
                    ? "Apenas confirmes stock y precio en el panel izquierdo, se habilita la sala directa con el comprador para acordar entrega y pago."
                    : "Cuando los proveedores confirmen stock real, vas a poder comparar precios, chatear en paralelo y sellar el acuerdo con un clic."}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
