"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/format";
import type { Category, Demand, Urgency } from "@/lib/types";
import { useProver } from "./prover-provider";
import { IconBroadcast } from "./icons";

const PRESETS: Array<{
  label: string;
  title: string;
  category: Category;
  quantity: number;
  unit: string;
  maxBudgetTotal: number;
  zone: string;
  urgency: Urgency;
  description: string;
}> = [
  {
    label: "Repuesto urgente",
    title: "Bomba presurizadora Rowa Tango SFL 20 original",
    category: "Ferretería e Industria",
    quantity: 1,
    unit: "unidad",
    maxBudgetTotal: 420000,
    zone: "Belgrano, CABA",
    urgency: "hoy",
    description:
      "Necesito equipo nuevo en caja cerrada con garantía oficial Rowa. Se retira hoy o entrega en obra antes de las 18 hs.",
  },
  {
    label: "Equipamiento IT",
    title: "UPS APC Smart-UPS 1500VA onda senoidal pura para rack",
    category: "Informática y Redes",
    quantity: 2,
    unit: "unidades",
    maxBudgetTotal: 1550000,
    zone: "Retiro, CABA",
    urgency: "48hs",
    description:
      "Con baterías nuevas de fábrica y factura A. Priorizamos proveedor con stock físico inmediato en CABA.",
  },
  {
    label: "Insumos gastronomía",
    title: "Cajas de café en grano tostado natural colombiano (bolsas x 1kg)",
    category: "Gastronomía e Insumos",
    quantity: 20,
    unit: "kg",
    maxBudgetTotal: 640000,
    zone: "Palermo, CABA",
    urgency: "esta-semana",
    description:
      "Tueste reciente (menos de 15 días), perfil espresso para cafetería de especialidad. Pago por transferencia.",
  },
];

export function DemandComposer({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { refresh } = useProver();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("Electricidad y Energía");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("unidades");
  const [maxBudgetTotal, setMaxBudgetTotal] = useState("350000");
  const [zone, setZone] = useState("Palermo, CABA");
  const [urgency, setUrgency] = useState<Urgency>("hoy");
  const [condition, setCondition] = useState<"nuevo" | "indistinto">("nuevo");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function applyPreset(preset: (typeof PRESETS)[number]) {
    setTitle(preset.title);
    setCategory(preset.category);
    setQuantity(String(preset.quantity));
    setUnit(preset.unit);
    setMaxBudgetTotal(String(preset.maxBudgetTotal));
    setZone(preset.zone);
    setUrgency(preset.urgency);
    setDescription(preset.description);
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/demands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          quantity: Number(quantity),
          unit,
          maxBudgetTotal: Number(maxBudgetTotal),
          zone,
          urgency,
          condition,
          description,
        }),
      });
      const payload = (await res.json()) as Demand & { error?: string };
      if (!res.ok) {
        throw new Error(payload.error ?? "No se pudo publicar la búsqueda.");
      }
      await refresh();
      onClose();
      router.push(`/demandas/${payload.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="composer-heading"
      className="mb-8 rounded-lg border border-line-strong bg-card p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
        <div>
          <h2 id="composer-heading" className="text-xl font-bold">
            Publicar nueva búsqueda
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            Tu pedido se envía en simultáneo a los proveedores verificados del rubro. Solo responden quienes tienen stock real.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-3 py-1.5 text-sm font-medium text-ink-soft hover:bg-muted hover:text-ink transition-colors"
        >
          Cancelar
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-medium text-ink-soft">
          Ejemplos rápidos:
        </span>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => applyPreset(preset)}
            className="rounded-md bg-muted px-3 py-1 text-[13px] font-medium text-ink hover:bg-line transition-colors"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="demand-title"
            className="block text-sm font-medium text-ink"
          >
            Qué necesitás conseguir
          </label>
          <input
            id="demand-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej: Cable subterráneo 4x10mm x 50m o Switch PoE 24 puertos"
            className="mt-1.5 w-full rounded-md border border-line-strong bg-card px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-soft focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="demand-category"
            className="block text-sm font-medium text-ink"
          >
            Rubro
          </label>
          <select
            id="demand-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="mt-1.5 w-full rounded-md border border-line-strong bg-card px-3.5 py-2.5 text-[15px] text-ink focus:border-accent focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="demand-qty"
              className="block text-sm font-medium text-ink"
            >
              Cantidad
            </label>
            <input
              id="demand-qty"
              type="number"
              min={1}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-line-strong bg-card px-3.5 py-2.5 font-mono text-[15px] tabular-nums text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="demand-unit"
              className="block text-sm font-medium text-ink"
            >
              Unidad
            </label>
            <input
              id="demand-unit"
              type="text"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="unidades, m², cajas"
              className="mt-1.5 w-full rounded-md border border-line-strong bg-card px-3.5 py-2.5 text-[15px] text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="demand-budget"
            className="block text-sm font-medium text-ink"
          >
            Presupuesto tope total (ARS)
          </label>
          <input
            id="demand-budget"
            type="number"
            min={1000}
            step={1000}
            required
            value={maxBudgetTotal}
            onChange={(e) => setMaxBudgetTotal(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-line-strong bg-card px-3.5 py-2.5 font-mono text-[15px] tabular-nums text-ink focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="demand-zone"
            className="block text-sm font-medium text-ink"
          >
            Zona de entrega o retiro
          </label>
          <input
            id="demand-zone"
            type="text"
            required
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            placeholder="Ej: Palermo, CABA"
            className="mt-1.5 w-full rounded-md border border-line-strong bg-card px-3.5 py-2.5 text-[15px] text-ink focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="demand-urgency"
            className="block text-sm font-medium text-ink"
          >
            Plazo requerido
          </label>
          <select
            id="demand-urgency"
            value={urgency}
            onChange={(e) => setUrgency(e.target.value as Urgency)}
            className="mt-1.5 w-full rounded-md border border-line-strong bg-card px-3.5 py-2.5 text-[15px] text-ink focus:border-accent focus:outline-none"
          >
            <option value="hoy">Urgente para hoy</option>
            <option value="48hs">Dentro de 48 horas</option>
            <option value="esta-semana">Esta semana</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="demand-condition"
            className="block text-sm font-medium text-ink"
          >
            Condición
          </label>
          <select
            id="demand-condition"
            value={condition}
            onChange={(e) =>
              setCondition(e.target.value as "nuevo" | "indistinto")
            }
            className="mt-1.5 w-full rounded-md border border-line-strong bg-card px-3.5 py-2.5 text-[15px] text-ink focus:border-accent focus:outline-none"
          >
            <option value="nuevo">Solo producto nuevo</option>
            <option value="indistinto">Nuevo o reacondicionado con garantía</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="demand-desc"
            className="block text-sm font-medium text-ink"
          >
            Especificaciones técnicas, marca deseada y facturación
          </label>
          <textarea
            id="demand-desc"
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Indicá marcas aceptadas, si necesitás Factura A, horarios de recepción o requisitos de garantía."
            className="mt-1.5 w-full rounded-md border border-line-strong bg-card px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-soft focus:border-accent focus:outline-none"
          />
        </div>

        {error ? (
          <p role="alert" className="sm:col-span-2 text-sm font-medium text-accent">
            {error}
          </p>
        ) : null}

        <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-[13px] text-ink-soft">
            Al publicar, Prover notifica en tiempo real a los proveedores del rubro seleccionado.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60 transition-colors"
          >
            <IconBroadcast className="h-4 w-4" />
            {submitting ? "Difundiendo pedido..." : "Difundir a proveedores"}
          </button>
        </div>
      </form>
    </section>
  );
}
