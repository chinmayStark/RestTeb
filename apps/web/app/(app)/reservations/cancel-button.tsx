"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CancelButton({ reservationId }: { reservationId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onCancel() {
    setPending(true);
    await fetch(`/api/reservations/${reservationId}/cancel`, { method: "POST" });
    setPending(false);
    router.refresh();
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => void onCancel()}
      className="rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-700"
    >
      {pending ? "Cancelling..." : "Cancel"}
    </button>
  );
}
