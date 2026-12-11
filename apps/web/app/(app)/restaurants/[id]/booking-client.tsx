"use client";

import { useCallback, useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";

type Availability = {
  availableTables: Array<{
    id: string;
    tableNumber: string;
    seatingCapacity: number;
  }>;
  suggestedCombination: {
    tables: Array<{ tableNumber: string; seatingCapacity: number }>;
    totalCapacity: number;
  } | null;
};

export function BookingClient({ restaurantId }: { restaurantId: string }) {
  const [guestCount, setGuestCount] = useState(2);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("19:00");
  const [endTime, setEndTime] = useState("21:00");
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadAvailability = useCallback(async () => {
    if (!date) return;
    const startAt = new Date(`${date}T${startTime}:00`);
    const endAt = new Date(`${date}T${endTime}:00`);
    const res = await fetch(
      `/api/restaurants/${restaurantId}/availability?startAt=${encodeURIComponent(startAt.toISOString())}&endAt=${encodeURIComponent(endAt.toISOString())}&guestCount=${guestCount}`,
    );
    const json = await res.json();
    if (json.success) setAvailability(json.data);
    else setMessage(json.message ?? "Failed to load availability");
  }, [date, startTime, endTime, guestCount, restaurantId]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const socket = await getSocket();
        if (!active) return;
        socket.emit("availability:subscribe", { restaurantId });
        const onChange = () => {
          void loadAvailability();
        };
        socket.on("table:availability_changed", onChange);
        socket.on("reservation:created", onChange);
        socket.on("reservation:cancelled", onChange);
        return () => {
          socket.off("table:availability_changed", onChange);
          socket.off("reservation:created", onChange);
          socket.off("reservation:cancelled", onChange);
          socket.emit("availability:unsubscribe", { restaurantId });
        };
      } catch {
        // socket optional for booking; REST still works
      }
    })();
    return () => {
      active = false;
    };
  }, [restaurantId, loadAvailability]);

  async function book() {
    setLoading(true);
    setMessage(null);
    try {
      const startAt = new Date(`${date}T${startTime}:00`);
      const endAt = new Date(`${date}T${endTime}:00`);
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString(),
          guestCount,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setMessage(json.message ?? "Booking failed");
        return;
      }
      setMessage(`Booked ${json.data.reservationNumber}`);
      await loadAvailability();
    } finally {
      setLoading(false);
    }
  }

  async function joinWaitlist() {
    setLoading(true);
    setMessage(null);
    try {
      const preferredDate = date;
      const preferredStartTime = new Date(`${date}T${startTime}:00`).toISOString();
      const res = await fetch(`/api/restaurants/${restaurantId}/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestCount,
          preferredDate,
          preferredStartTime,
        }),
      });
      const json = await res.json();
      setMessage(json.success ? "Joined waitlist" : (json.message ?? "Failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8 space-y-4 rounded-2xl border border-[var(--border)] bg-white p-6">
      <h2 className="text-xl font-semibold">Reserve a table</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          Date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Guests
          <input
            type="number"
            min={1}
            value={guestCount}
            onChange={(e) => setGuestCount(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Start
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2"
          />
        </label>
        <label className="text-sm">
          End
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void loadAvailability()}
          className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-semibold"
        >
          Check availability
        </button>
        <button
          type="button"
          disabled={loading || !date}
          onClick={() => void book()}
          className="rt-btn-primary rounded-xl bg-[var(--rt-forest)] px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          Book
        </button>
        <button
          type="button"
          disabled={loading || !date}
          onClick={() => void joinWaitlist()}
          className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-semibold"
        >
          Join waitlist
        </button>
      </div>

      {message ? <p className="text-sm text-slate-700">{message}</p> : null}

      {availability ? (
        <div className="text-sm text-slate-700">
          <p>
            Available tables:{" "}
            {availability.availableTables.map((t) => t.tableNumber).join(", ") ||
              "none"}
          </p>
          {availability.suggestedCombination ? (
            <p className="mt-1">
              Suggested:{" "}
              {availability.suggestedCombination.tables
                .map((t) => `${t.tableNumber}(${t.seatingCapacity})`)
                .join(" + ")}{" "}
              = {availability.suggestedCombination.totalCapacity} seats
            </p>
          ) : (
            <p className="mt-1">No suitable combination for this party size.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
