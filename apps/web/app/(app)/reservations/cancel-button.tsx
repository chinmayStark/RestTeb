"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CancelButton({ reservationId }: { reservationId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onCancel() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/reservations/${reservationId}/cancel`, {
        method: "POST",
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.message ?? "Cancel failed");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error — try again");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-1 text-right">
      <button
        type="button"
        disabled={pending}
        onClick={() => void onCancel()}
        className="rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 disabled:opacity-60"
      >
        {pending ? "Cancelling…" : "Cancel"}
      </button>
      {error ? <p className="text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
