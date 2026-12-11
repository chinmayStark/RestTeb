"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { StatusBanner } from "@/components/ui/status-banner";
import { getSocket } from "@/lib/socket";

type Membership = {
  restaurantId: string;
  role: string;
  restaurantName: string;
};

type FloorTable = {
  id: string;
  tableNumber: string;
  seatingCapacity: number;
  section: string;
  computedState: string;
};

type ReservationRow = {
  id: string;
  reservationNumber: string;
  status: string;
  guestCount: number;
  startAt: string;
  endAt: string;
};

type WaitlistRow = {
  id: string;
  guestCount: number;
  status: string;
  preferredStartTime: string;
  customer?: { name?: string | null; email?: string | null };
};

function todayIsoDate() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function ManagerClient({ memberships }: { memberships: Membership[] }) {
  const [restaurantId, setRestaurantId] = useState(memberships[0]?.restaurantId ?? "");
  const [floor, setFloor] = useState<FloorTable[]>([]);
  const [reservations, setReservations] = useState<ReservationRow[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistRow[]>([]);
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRole, setStaffRole] = useState<"WAITER" | "MANAGER">("WAITER");
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState(4);
  const [message, setMessage] = useState<string | null>(null);
  const [tone, setTone] = useState<"info" | "success" | "error">("info");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const [regName, setRegName] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regOpen, setRegOpen] = useState("10:00");
  const [regClose, setRegClose] = useState("22:00");

  const activeName = useMemo(
    () => memberships.find((m) => m.restaurantId === restaurantId)?.restaurantName,
    [memberships, restaurantId],
  );

  function flash(text: string, nextTone: "info" | "success" | "error" = "info") {
    setMessage(text);
    setTone(nextTone);
  }

  const refresh = useCallback(async () => {
    if (!restaurantId) return;
    setLoading(true);
    try {
      const [floorRes, resRes, waitRes] = await Promise.all([
        fetch(`/api/restaurants/${restaurantId}/seating?floor=1`),
        fetch(`/api/reservations?restaurantId=${restaurantId}`),
        fetch(`/api/restaurants/${restaurantId}/waitlist`),
      ]);
      const floorJson = await floorRes.json();
      const resJson = await resRes.json();
      const waitJson = await waitRes.json();
      if (floorJson.success) setFloor(floorJson.data);
      else flash(floorJson.message ?? "Failed to load tables", "error");
      if (resJson.success) setReservations(resJson.data);
      else flash(resJson.message ?? "Failed to load reservations", "error");
      if (waitJson.success) setWaitlist(waitJson.data);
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
        socket.emit("restaurant:join", { restaurantId, room: "managers" });
        socket.emit("restaurant:join", { restaurantId, room: "staff" });
        const onChange = () => void refresh();
        socket.on("table:availability_changed", onChange);
        socket.on("reservation:created", onChange);
        socket.on("reservation:cancelled", onChange);
        socket.on("table:occupied", onChange);
        socket.on("table:released", onChange);
        socket.on("waitlist:updated", onChange);
        cleanup = () => {
          socket.off("table:availability_changed", onChange);
          socket.emit("restaurant:leave", { restaurantId });
        };
      } catch {
        /* sockets optional */
      }
    })();
    return () => cleanup?.();
  }, [restaurantId, refresh]);

  async function registerRestaurant() {
    const name = regName.trim();
    if (!name) {
      flash("Restaurant name is required", "error");
      return;
    }
    if (!regAddress.trim() || !regPhone.trim() || !regEmail.trim()) {
      flash("Address, phone, and email are required", "error");
      return;
    }
    setBusy("register");
    try {
      const res = await fetch("/api/restaurants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          address: regAddress.trim(),
          phone: regPhone.trim(),
          email: regEmail.trim(),
          openingTime: regOpen,
          closingTime: regClose,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        flash(json.message ?? "Registration failed", "error");
        return;
      }
      flash(`Registered ${json.data.name}`, "success");
      window.location.reload();
    } finally {
      setBusy(null);
    }
  }

  async function addTable() {
    if (!restaurantId) return;
    if (!tableNumber.trim()) {
      flash("Table number is required", "error");
      return;
    }
    setBusy("table");
    try {
      const res = await fetch(`/api/restaurants/${restaurantId}/tables`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableNumber: tableNumber.trim(),
          seatingCapacity: capacity,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        flash(json.message ?? "Could not add table", "error");
        return;
      }
      setTableNumber("");
      flash("Table added", "success");
      await refresh();
    } finally {
      setBusy(null);
    }
  }

  async function inviteStaff() {
    if (!restaurantId) return;
    if (!staffEmail.trim()) {
      flash("Staff email is required", "error");
      return;
    }
    setBusy("invite");
    try {
      const res = await fetch(`/api/restaurants/${restaurantId}/users/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: staffEmail.trim(), role: staffRole }),
      });
      const json = await res.json();
      flash(
        json.success ? "Staff invited" : (json.message ?? "Invite failed"),
        json.success ? "success" : "error",
      );
      if (json.success) setStaffEmail("");
    } finally {
      setBusy(null);
    }
  }

  async function setReservationStatus(id: string, status: "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW") {
    setBusy(`res-${id}-${status}`);
    try {
      const path =
        status === "CANCELLED"
          ? `/api/reservations/${id}/cancel`
          : `/api/reservations/${id}/status`;
      const res = await fetch(path, {
        method: status === "CANCELLED" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body:
          status === "CANCELLED"
            ? undefined
            : JSON.stringify({ status }),
      });
      const json = await res.json();
      flash(
        json.success ? `Reservation ${status.toLowerCase()}` : (json.message ?? "Update failed"),
        json.success ? "success" : "error",
      );
      await refresh();
    } finally {
      setBusy(null);
    }
  }

  async function updateWaitlist(id: string, status: "BOOKED" | "CANCELLED" | "EXPIRED") {
    setBusy(`wait-${id}`);
    try {
      const res = await fetch(`/api/waitlist/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      flash(
        json.success ? `Waitlist ${status.toLowerCase()}` : (json.message ?? "Update failed"),
        json.success ? "success" : "error",
      );
      await refresh();
    } finally {
      setBusy(null);
    }
  }

  const stateColor: Record<string, string> = {
    AVAILABLE: "bg-emerald-100 border-emerald-300",
    RESERVED: "bg-amber-100 border-amber-300",
    OCCUPIED: "bg-rose-100 border-rose-300",
    MAINTENANCE: "bg-slate-200 border-slate-400",
  };

  return (
    <div className="mt-6 space-y-8">
      <StatusBanner message={message} tone={tone} />

      <section className="rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5">
        <h2 className="text-lg font-semibold">Restaurant Registration</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Register a new restaurant. You become the owner and can open the floor-plan designer next.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm sm:col-span-2">
            Restaurant name <span className="text-red-600">*</span>
            <input
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              required
              placeholder="e.g. Demo Bistro"
              className="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2"
            />
          </label>
          <label className="text-sm sm:col-span-2">
            Address <span className="text-red-600">*</span>
            <input
              value={regAddress}
              onChange={(e) => setRegAddress(e.target.value)}
              placeholder="12 Market Street"
              className="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2"
            />
          </label>
          <label className="text-sm">
            Phone <span className="text-red-600">*</span>
            <input
              value={regPhone}
              onChange={(e) => setRegPhone(e.target.value)}
              placeholder="9111111111"
              className="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2"
            />
          </label>
          <label className="text-sm">
            Email <span className="text-red-600">*</span>
            <input
              type="email"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              placeholder="hello@restaurant.test"
              className="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2"
            />
          </label>
          <label className="text-sm">
            Opening time
            <input
              type="time"
              value={regOpen}
              onChange={(e) => setRegOpen(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2"
            />
          </label>
          <label className="text-sm">
            Closing time
            <input
              type="time"
              value={regClose}
              onChange={(e) => setRegClose(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2"
            />
          </label>
        </div>
        <button
          type="button"
          disabled={busy === "register"}
          onClick={() => void registerRestaurant()}
          className="rt-btn-primary mt-4 rounded-xl bg-[var(--rt-forest)] px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          {busy === "register" ? "Registering…" : "Register restaurant"}
        </button>
      </section>

      {memberships.length > 0 ? (
        <>
          <label className="block text-sm">
            Active restaurant
            <select
              value={restaurantId}
              onChange={(e) => setRestaurantId(e.target.value)}
              className="mt-1 w-full max-w-md rounded-xl border border-[var(--border)] px-3 py-2"
            >
              {memberships.map((m) => (
                <option key={m.restaurantId} value={m.restaurantId}>
                  {m.restaurantName} ({m.role})
                </option>
              ))}
            </select>
          </label>

          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-semibold">Live tables {activeName ? `· ${activeName}` : ""}</h2>
                <p className="text-xs text-[var(--muted)]">
                  Status uses color and text labels. {loading ? "Refreshing…" : `Updated ${todayIsoDate()}`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void refresh()}
                  className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-sm"
                >
                  Refresh
                </button>
                <a
                  href={`/dashboard/restaurants/${restaurantId}/floor-plan`}
                  className="rt-btn-primary rounded-xl bg-[var(--rt-forest)] px-3 py-1.5 text-sm font-semibold"
                >
                  Open floor-plan designer
                </a>
              </div>
            </div>
            {floor.length === 0 && !loading ? (
              <p className="rounded-xl border border-dashed border-[var(--border)] bg-white p-4 text-sm text-[var(--muted)]">
                No tables yet. Add one below or design them in the floor-plan editor.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {floor.map((t) => (
                  <div
                    key={t.id}
                    className={`rounded-xl border p-3 text-sm ${stateColor[t.computedState] ?? "bg-white"}`}
                  >
                    <p className="font-semibold">{t.tableNumber}</p>
                    <p>{t.seatingCapacity} seats</p>
                    <p className="text-xs font-medium uppercase tracking-wide">
                      {t.computedState}
                    </p>
                    <p className="text-xs text-[var(--muted)]">{t.section}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
              <h3 className="font-semibold">Add table</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="T5"
                  aria-label="Table number"
                  className="rounded-xl border px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min={1}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value) || 1)}
                  aria-label="Seating capacity"
                  className="w-20 rounded-xl border px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  disabled={busy === "table"}
                  onClick={() => void addTable()}
                  className="rt-btn-primary rounded-xl bg-[var(--rt-forest)] px-3 py-2 text-sm disabled:opacity-60"
                >
                  {busy === "table" ? "Adding…" : "Add"}
                </button>
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
              <h3 className="font-semibold">Invite staff</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="waiter@vibethon.test"
                  aria-label="Staff email"
                  className="rounded-xl border px-3 py-2 text-sm"
                />
                <select
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value as "WAITER" | "MANAGER")}
                  aria-label="Staff role"
                  className="rounded-xl border px-3 py-2 text-sm"
                >
                  <option value="WAITER">WAITER</option>
                  <option value="MANAGER">MANAGER</option>
                </select>
                <button
                  type="button"
                  disabled={busy === "invite"}
                  onClick={() => void inviteStaff()}
                  className="rt-btn-primary rounded-xl bg-[var(--rt-forest)] px-3 py-2 text-sm disabled:opacity-60"
                >
                  {busy === "invite" ? "Inviting…" : "Invite"}
                </button>
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-semibold">Reservations</h2>
            {reservations.length === 0 ? (
              <p className="mt-2 rounded-xl border border-dashed bg-white p-4 text-sm text-[var(--muted)]">
                No reservations for this restaurant yet.
              </p>
            ) : (
              <ul className="mt-2 space-y-2 text-sm">
                {reservations.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-white p-3"
                  >
                    <div>
                      <p className="font-medium">
                        {r.reservationNumber} · {r.status}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        {new Date(r.startAt).toLocaleString()} · {r.guestCount} guests
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {r.status === "PENDING" ? (
                        <button
                          type="button"
                          disabled={busy?.startsWith(`res-${r.id}`)}
                          onClick={() => void setReservationStatus(r.id, "CONFIRMED")}
                          className="rounded-lg border border-emerald-200 px-2 py-1 text-xs font-semibold text-emerald-800"
                        >
                          Confirm
                        </button>
                      ) : null}
                      {r.status === "CONFIRMED" || r.status === "PENDING" ? (
                        <button
                          type="button"
                          disabled={busy?.startsWith(`res-${r.id}`)}
                          onClick={() => void setReservationStatus(r.id, "CANCELLED")}
                          className="rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-700"
                        >
                          Cancel
                        </button>
                      ) : null}
                      {r.status === "CONFIRMED" ? (
                        <button
                          type="button"
                          disabled={busy?.startsWith(`res-${r.id}`)}
                          onClick={() => void setReservationStatus(r.id, "COMPLETED")}
                          className="rounded-lg border px-2 py-1 text-xs"
                        >
                          Complete
                        </button>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="font-semibold">Waitlist</h2>
            {waitlist.length === 0 ? (
              <p className="mt-2 rounded-xl border border-dashed bg-white p-4 text-sm text-[var(--muted)]">
                Waitlist is empty.
              </p>
            ) : (
              <ul className="mt-2 space-y-2 text-sm">
                {waitlist.map((w) => (
                  <li
                    key={w.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-white p-3"
                  >
                    <div>
                      <p className="font-medium">
                        {w.customer?.name ?? w.customer?.email ?? "Guest"} · {w.status}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        {w.guestCount} guests · preferred{" "}
                        {new Date(w.preferredStartTime).toLocaleString()}
                      </p>
                    </div>
                    {w.status === "WAITING" || w.status === "NOTIFIED" ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy === `wait-${w.id}`}
                          onClick={() => void updateWaitlist(w.id, "BOOKED")}
                          className="rounded-lg border border-emerald-200 px-2 py-1 text-xs font-semibold text-emerald-800"
                        >
                          Mark booked
                        </button>
                        <button
                          type="button"
                          disabled={busy === `wait-${w.id}`}
                          onClick={() => void updateWaitlist(w.id, "CANCELLED")}
                          className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-700"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : (
        <p className="rounded-xl border border-dashed bg-white p-4 text-sm text-[var(--muted)]">
          No manager/owner memberships yet. Use <strong>Restaurant Registration</strong> above,
          or sign in as <code>owner@vibethon.test</code> after seeding.
        </p>
      )}
    </div>
  );
}
