import { Suspense } from "react";
import { DealRoom } from "@/components/deal-room";

export default function DemandDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-sm text-ink-soft">Abriendo sala de operación...</p>
        </main>
      }
    >
      <DealRoom />
    </Suspense>
  );
}
