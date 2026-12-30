"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { RoleId, StoreData, SupplierProfile } from "@/lib/types";

interface ProverContextValue {
  store: StoreData | null;
  loading: boolean;
  error: string | null;
  activeRole: RoleId;
  activeSupplier: SupplierProfile | null;
  setActiveRole: (role: RoleId) => void;
  refresh: () => Promise<void>;
  resetDemo: () => Promise<void>;
}

const ProverContext = createContext<ProverContextValue | null>(null);

const ROLE_KEY = "prover:activeRole";
const ROLE_EVENT = "prover:role-change";

function subscribeRole(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(ROLE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(ROLE_EVENT, callback);
  };
}

function getRoleSnapshot(): RoleId {
  try {
    return window.localStorage.getItem(ROLE_KEY) || "buyer";
  } catch {
    return "buyer";
  }
}

function getServerRoleSnapshot(): RoleId {
  return "buyer";
}

export function ProverProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeRole = useSyncExternalStore(
    subscribeRole,
    getRoleSnapshot,
    getServerRoleSnapshot,
  );

  const setActiveRole = useCallback((role: RoleId) => {
    try {
      window.localStorage.setItem(ROLE_KEY, role);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event(ROLE_EVENT));
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) throw new Error("No se pudo cargar el estado de Prover.");
      const data = (await res.json()) as StoreData;
      setStore(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setLoading(false);
    }
  }, []);

  const resetDemo = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/state", { method: "POST" });
      if (!res.ok) throw new Error("No se pudo reiniciar el piloto.");
      const data = (await res.json()) as StoreData;
      setStore(data);
      setActiveRole("buyer");
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al reiniciar");
    } finally {
      setLoading(false);
    }
  }, [setActiveRole]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/state", { cache: "no-store" });
        if (!res.ok) throw new Error("No se pudo cargar el estado de Prover.");
        const data = (await res.json()) as StoreData;
        if (!cancelled) {
          setStore(data);
          setError(null);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Error de conexión");
          setLoading(false);
        }
      }
    };

    void load();
    const timer = window.setInterval(() => {
      void load();
    }, 8000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  const activeSupplier =
    activeRole === "buyer" || !store
      ? null
      : (store.suppliers.find((s) => s.id === activeRole) ?? null);

  return (
    <ProverContext.Provider
      value={{
        store,
        loading,
        error,
        activeRole,
        activeSupplier,
        setActiveRole,
        refresh,
        resetDemo,
      }}
    >
      {children}
    </ProverContext.Provider>
  );
}

export function useProver(): ProverContextValue {
  const ctx = useContext(ProverContext);
  if (!ctx) throw new Error("useProver debe usarse dentro de ProverProvider");
  return ctx;
}
