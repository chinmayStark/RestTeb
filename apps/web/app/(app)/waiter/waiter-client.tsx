"use client";

import { useCallback, useEffect, useState } from "react";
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

  const refresh = useCallback(async () => {
    if (!restaurantId) return;
    const res = await fetch(`/api/restaurants/${restaurantId}/seating?floor=1`);
    const json = await res.json();
    if (json.success) setFloor(json.data);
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

  async function seat(tableId: string, walkIn = false) {
    const res = await fetch(`/api/tables/${tableId}/seat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const json = await res.json();
    setMessage(
      json.success
        ? walkIn
          ? "Walk-in seated"
          : "Seated"
        : (json.message ?? "Failed"),
    );
    await refresh();
  }

  async function release(tableId: string) {
    const res = await fetch(`/api/tables/${tableId}/release`, { method: "POST" });
    const json = await res.json();
    setMessage(json.success ? "Released" : (json.message ?? "Failed"));
    await refresh();
  }

  if (memberships.length === 0) {
    return (
      <p className="mt-6 text-sm text-[var(--muted)]">
        No staff memberships. Login as waiter@vibethon.test after seeding.
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <select
        value={restaurantId}
        onChange={(e) => setRestaurantId(e.target.value)}
        className="rounded-xl border border-[var(--border)] px-3 py-2"
      >
        {memberships.map((m) => (
          <option key={m.restaurantId} value={m.restaurantId}>
            {m.restaurantName}
          </option>
        ))}
      </select>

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
                  onClick={() => void seat(t.id, true)}
                  className="rt-btn-primary rounded-lg bg-[var(--rt-forest)] px-2 py-1 text-xs"
                >
                  Seat / walk-in
                </button>
              ) : null}
              {t.computedState === "OCCUPIED" ? (
                <button
                  type="button"
                  onClick={() => void release(t.id)}
                  className="rounded-lg border px-2 py-1 text-xs"
                >
                  Release
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
      {message ? <p className="text-sm">{message}</p> : null}
    </div>
  );
}
