"use client";

import { useCallback, useEffect, useState } from "react";
import { StatusBanner } from "@/components/ui/status-banner";
import { getSocket } from "@/lib/socket";

type Membership = {
  restaurantId: string;
  restaurantName: string;
  role: string;
};

type FloorTable = {
  id: string;
  tableNumber: string;
  seatingCapacity: number;
  computedState: string;
};

export function WaiterClient({ memberships }: { memberships: Membership[] }) {
  const [restaurantId, setRestaurantId] = useState(memberships[0]?.restaurantId ?? "");
  const [floor, setFloor] = useState<FloorTable[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [tone, setTone] = useState<"info" | "success" | "error">("info");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  function flash(text: string, next: "info" | "success" | "error" = "info") {
    setMessage(text);
    setTone(next);
  }

  const refresh = useCallback(async () => {
    if (!restaurantId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/restaurants/${restaurantId}/seating?floor=1`);
      const json = await res.json();
      if (json.success) setFloor(json.data);
      else flash(json.message ?? "Failed to load tables", "error");
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!restaurantId) return;
    let cleanup: (() => void) | undefined;
    (async () => {
      try {
        const socket = await getSocket();
        socket.emit("restaurant:join", { restaurantId, room: "staff" });
        const onChange = () => void refresh();
        socket.on("table:occupied", onChange);
        socket.on("table:released", onChange);
        socket.on("table:availability_changed", onChange);
        cleanup = () => {
          socket.off("table:occupied", onChange);
          socket.emit("restaurant:leave", { restaurantId });
        };
      } catch {
        /* ignore */
      }
    })();
    return () => cleanup?.();
  }, [restaurantId, refresh]);

  async function seat(tableId: string) {
    setBusyId(tableId);
    try {
      const res = await fetch(`/api/tables/${tableId}/seat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = await res.json();
      flash(
        json.success ? "Guest seated (walk-in)" : (json.message ?? "Seat failed"),
        json.success ? "success" : "error",
      );
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function release(tableId: string) {
    setBusyId(tableId);
    try {
      const res = await fetch(`/api/tables/${tableId}/release`, { method: "POST" });
      const json = await res.json();
      flash(
        json.success ? "Table released" : (json.message ?? "Release failed"),
        json.success ? "success" : "error",
      );
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  if (memberships.length === 0) {
    return (
      <p className="mt-6 rounded-xl border border-dashed bg-white p-4 text-sm text-[var(--muted)]">
        No staff memberships. Sign in as <code>waiter@vibethon.test</code> after seeding.
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          Restaurant
          <select
            value={restaurantId}
            onChange={(e) => setRestaurantId(e.target.value)}
            className="mt-1 block rounded-xl border border-[var(--border)] px-3 py-2"
          >
            {memberships.map((m) => (
              <option key={m.restaurantId} value={m.restaurantId}>
                {m.restaurantName}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => void refresh()}
          className="rounded-xl border px-3 py-2 text-sm"
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <StatusBanner message={message} tone={tone} />

      {loading && floor.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">Loading tables…</p>
      ) : null}

      {!loading && floor.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-white p-4 text-sm text-[var(--muted)]">
          No tables for this restaurant.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {floor.map((t) => (
            <div key={t.id} className="rounded-xl border bg-white p-3 text-sm">
              <p className="font-semibold">
                {t.tableNumber} · {t.computedState}
              </p>
              <p>{t.seatingCapacity} seats</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {t.computedState !== "OCCUPIED" && t.computedState !== "MAINTENANCE" ? (
                  <button
                    type="button"
                    disabled={busyId === t.id}
                    onClick={() => void seat(t.id)}
                    className="rt-btn-primary rounded-lg bg-[var(--rt-forest)] px-2 py-1 text-xs disabled:opacity-60"
                  >
                    {busyId === t.id ? "…" : "Seat / walk-in"}
                  </button>
                ) : null}
                {t.computedState === "OCCUPIED" ? (
                  <button
                    type="button"
                    disabled={busyId === t.id}
                    onClick={() => void release(t.id)}
                    className="rounded-lg border px-2 py-1 text-xs disabled:opacity-60"
                  >
                    {busyId === t.id ? "…" : "Release"}
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
