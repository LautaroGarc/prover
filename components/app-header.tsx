"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProver } from "./prover-provider";
import { IconBroadcast } from "./icons";

export function AppHeader() {
  const pathname = usePathname();
  const { store, activeRole, setActiveRole, resetDemo } = useProver();

  const openCount =
    store?.demands.filter((d) => d.status !== "acordada").length ?? 0;
  const agreementsCount = store?.agreements.length ?? 0;

  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-ink hover:opacity-85 transition-opacity"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-ink text-card">
              <IconBroadcast className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              Prover
            </span>
          </Link>

          <nav aria-label="Principal" className="flex items-center gap-1">
            <Link
              href="/"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                pathname === "/" || pathname.startsWith("/demandas")
                  ? "bg-muted text-ink"
                  : "text-ink-soft hover:bg-muted/60 hover:text-ink"
              }`}
            >
              Mercado en vivo
              {store ? (
                <span className="ml-1.5 font-mono text-[13px] tabular-nums text-ink-soft">
                  {openCount}
                </span>
              ) : null}
            </Link>
            <Link
              href="/acuerdos"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                pathname.startsWith("/acuerdos")
                  ? "bg-muted text-ink"
                  : "text-ink-soft hover:bg-muted/60 hover:text-ink"
              }`}
            >
              Acuerdos
              {store ? (
                <span className="ml-1.5 font-mono text-[13px] tabular-nums text-ink-soft">
                  {agreementsCount}
                </span>
              ) : null}
            </Link>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="role-switcher"
              className="text-[13px] font-medium text-ink-soft"
            >
              Operar como:
            </label>
            <select
              id="role-switcher"
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value)}
              className="rounded-md border border-line-strong bg-card px-3 py-1.5 text-sm font-medium text-ink focus:border-accent focus:outline-none"
            >
              <option value="buyer">
                Comprador: {store?.buyer.name ?? "Martín Echeverría"}
              </option>
              <optgroup label="Proveedores verificados">
                {(store?.suppliers ?? []).map((sup) => (
                  <option key={sup.id} value={sup.id}>
                    Proveedor: {sup.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <button
            type="button"
            onClick={() => void resetDemo()}
            className="rounded-md border border-line px-2.5 py-1.5 text-[13px] font-medium text-ink-soft hover:border-line-strong hover:text-ink transition-colors"
            title="Restaurar datos iniciales del piloto"
          >
            Reiniciar demo
          </button>
        </div>
      </div>
    </header>
  );
}
