"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { StatusBanner } from "@/components/ui/status-banner";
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

function todayLocalDate() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function BookingClient({ restaurantId }: { restaurantId: string }) {
  const [guestCount, setGuestCount] = useState(2);
  const [date, setDate] = useState(todayLocalDate);
  const [startTime, setStartTime] = useState("19:00");
  const [endTime, setEndTime] = useState("21:00");
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [tone, setTone] = useState<"info" | "success" | "error">("info");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);

  const minDate = useMemo(() => todayLocalDate(), []);

  function flash(text: string, next: "info" | "success" | "error" = "info") {
    setMessage(text);
    setTone(next);
  }

  function buildRange() {
    if (!date) {
      flash("Choose a date first", "error");
      return null;
    }
    const startAt = new Date(`${date}T${startTime}:00`);
    const endAt = new Date(`${date}T${endTime}:00`);
    if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
      flash("Invalid date or time", "error");
      return null;
    }
    if (endAt <= startAt) {
      flash("End time must be after start time", "error");
      return null;
    }
    if (guestCount < 1) {
      flash("Guest count must be at least 1", "error");
      return null;
    }
    if (startAt.getTime() < Date.now() - 60_000) {
      flash("Cannot book a time in the past", "error");
      return null;
    }
    return { startAt, endAt };
  }

  const loadAvailability = useCallback(async () => {
    const range = (() => {
      if (!date) return null;
      const startAt = new Date(`${date}T${startTime}:00`);
      const endAt = new Date(`${date}T${endTime}:00`);
      if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) return null;
      if (endAt <= startAt) return null;
      return { startAt, endAt };
    })();
    if (!range) return;

    setChecking(true);
    setMessage(null);
    try {
      const res = await fetch(
        `/api/restaurants/${restaurantId}/availability?startAt=${encodeURIComponent(range.startAt.toISOString())}&endAt=${encodeURIComponent(range.endAt.toISOString())}&guestCount=${guestCount}`,
      );
      const json = await res.json();
      if (json.success) {
        setAvailability(json.data);
      } else {
        flash(json.message ?? "Failed to load availability", "error");
      }
    } finally {
      setChecking(false);
    }
  }, [date, startTime, endTime, guestCount, restaurantId]);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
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
        cleanup = () => {
          socket.off("table:availability_changed", onChange);
          socket.off("reservation:created", onChange);
          socket.off("reservation:cancelled", onChange);
          socket.emit("availability:unsubscribe", { restaurantId });
        };
      } catch {
        /* REST still works without sockets */
      }
    })();
    return () => {
      active = false;
      cleanup?.();
    };
  }, [restaurantId, loadAvailability]);

  async function book() {
    const range = buildRange();
    if (!range) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          startAt: range.startAt.toISOString(),
          endAt: range.endAt.toISOString(),
          guestCount,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        flash(json.message ?? "Booking failed", "error");
        return;
      }
      flash(`Booked ${json.data.reservationNumber}. View it under My reservations.`, "success");
      await loadAvailability();
    } finally {
      setLoading(false);
    }
  }

  async function joinWaitlist() {
    const range = buildRange();
    if (!range) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/restaurants/${restaurantId}/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestCount,
          preferredDate: date,
          preferredStartTime: range.startAt.toISOString(),
        }),
      });
      const json = await res.json();
      flash(
        json.success ? "Joined waitlist" : (json.message ?? "Could not join waitlist"),
        json.success ? "success" : "error",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8 space-y-4 rounded-2xl border border-[var(--border)] bg-white p-6">
      <h2 className="text-xl font-semibold">Reserve a table</h2>
      <p className="text-sm text-[var(--muted)]">
        Check availability, then book. You must be signed in.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          Date <span className="text-red-600">*</span>
          <input
            type="date"
            min={minDate}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Guests <span className="text-red-600">*</span>
          <input
            type="number"
            min={1}
            value={guestCount}
            onChange={(e) => setGuestCount(Number(e.target.value) || 1)}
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
          disabled={checking || !date}
          onClick={() => void loadAvailability()}
          className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          {checking ? "Checking…" : "Check availability"}
        </button>
        <button
          type="button"
          disabled={loading || !date}
          onClick={() => void book()}
          className="rt-btn-primary rounded-xl bg-[var(--rt-forest)] px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          {loading ? "Working…" : "Book"}
        </button>
        <button
          type="button"
          disabled={loading || !date}
          onClick={() => void joinWaitlist()}
          className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          Join waitlist
        </button>
      </div>

      <StatusBanner message={message} tone={tone} />

      {checking && !availability ? (
        <p className="text-sm text-[var(--muted)]">Loading availability…</p>
      ) : null}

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
            <p className="mt-1">No suitable combination for this party size. Try waitlist.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
