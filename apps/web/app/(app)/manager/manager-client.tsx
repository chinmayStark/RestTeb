"use client";

import { useCallback, useEffect, useState } from "react";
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

export function ManagerClient({ memberships }: { memberships: Membership[] }) {
  const [restaurantId, setRestaurantId] = useState(memberships[0]?.restaurantId ?? "");
  const [floor, setFloor] = useState<FloorTable[]>([]);
  const [reservations, setReservations] = useState<Array<Record<string, unknown>>>([]);
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRole, setStaffRole] = useState<"WAITER" | "MANAGER">("WAITER");
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState(4);
  const [message, setMessage] = useState<string | null>(null);
  const [createName, setCreateName] = useState("");

  const refresh = useCallback(async () => {
    if (!restaurantId) return;
    const [floorRes, resRes] = await Promise.all([
      fetch(`/api/restaurants/${restaurantId}/seating?floor=1`),
      fetch(`/api/reservations?restaurantId=${restaurantId}`),
    ]);
    const floorJson = await floorRes.json();
    const resJson = await resRes.json();
    if (floorJson.success) setFloor(floorJson.data);
    if (resJson.success) setReservations(resJson.data);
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
        cleanup = () => {
          socket.off("table:availability_changed", onChange);
          socket.emit("restaurant:leave", { restaurantId });
        };
      } catch {
        /* ignore */
      }
    })();
    return () => cleanup?.();
  }, [restaurantId, refresh]);

  async function createRestaurant() {
    const res = await fetch("/api/restaurants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: createName || "New Restaurant",
        address: "TBD",
        phone: "0000000000",
        email: "owner@example.com",
        openingTime: "10:00",
        closingTime: "22:00",
      }),
    });
    const json = await res.json();
    setMessage(json.success ? `Created ${json.data.name}` : json.message);
    if (json.success) window.location.reload();
  }

  async function addTable() {
    const res = await fetch(`/api/restaurants/${restaurantId}/tables`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tableNumber, seatingCapacity: capacity }),
    });
    const json = await res.json();
    setMessage(json.success ? "Table added" : json.message);
    await refresh();
  }

  async function inviteStaff() {
    const res = await fetch(`/api/restaurants/${restaurantId}/users/invite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: staffEmail, role: staffRole }),
    });
    const json = await res.json();
    setMessage(json.success ? "Staff invited" : json.message);
  }

  const stateColor: Record<string, string> = {
    AVAILABLE: "bg-emerald-100 border-emerald-300",
    RESERVED: "bg-amber-100 border-amber-300",
    OCCUPIED: "bg-rose-100 border-rose-300",
    MAINTENANCE: "bg-slate-200 border-slate-400",
  };

  return (
    <div className="mt-6 space-y-8">
      <section className="rounded-2xl border border-[var(--border)] bg-white p-4">
        <h2 className="font-semibold">Create restaurant</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            value={createName}
            onChange={(e) => setCreateName(e.target.value)}
            placeholder="Name"
            className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => void createRestaurant()}
            className="rt-btn-primary rounded-xl bg-[var(--rt-forest)] px-4 py-2 text-sm font-semibold"
          >
            Create
          </button>
        </div>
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
              <h2 className="font-semibold">Floor plan</h2>
              <a
                href={`/dashboard/restaurants/${restaurantId}/floor-plan`}
                className="rt-btn-primary rounded-xl bg-[var(--rt-forest)] px-3 py-1.5 text-sm font-semibold"
              >
                Open designer
              </a>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {floor.map((t) => (
                <div
                  key={t.id}
                  className={`rounded-xl border p-3 text-sm ${stateColor[t.computedState] ?? "bg-white"}`}
                >
                  <p className="font-semibold">{t.tableNumber}</p>
                  <p>{t.seatingCapacity} seats</p>
                  <p className="text-xs uppercase tracking-wide">{t.computedState}</p>
                  <p className="text-xs text-[var(--muted)]">{t.section}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
              <h3 className="font-semibold">Add table</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="T5"
                  className="rounded-xl border px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-20 rounded-xl border px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => void addTable()}
                  className="rt-btn-primary rounded-xl bg-[var(--rt-forest)] px-3 py-2 text-sm"
                >
                  Add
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
                  className="rounded-xl border px-3 py-2 text-sm"
                />
                <select
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value as "WAITER" | "MANAGER")}
                  className="rounded-xl border px-3 py-2 text-sm"
                >
                  <option value="WAITER">WAITER</option>
                  <option value="MANAGER">MANAGER</option>
                </select>
                <button
                  type="button"
                  onClick={() => void inviteStaff()}
                  className="rt-btn-primary rounded-xl bg-[var(--rt-forest)] px-3 py-2 text-sm"
                >
                  Invite
                </button>
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-semibold">Reservations</h2>
            <ul className="mt-2 space-y-2 text-sm">
              {reservations.map((r) => (
                <li key={String(r.id)} className="rounded-xl border bg-white p-3">
                  {String(r.reservationNumber)} · {String(r.status)} · guests{" "}
                  {String(r.guestCount)}
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <p className="text-sm text-[var(--muted)]">
          You have no manager/owner memberships yet. Create a restaurant above or
          login as owner@vibethon.test after seeding.
        </p>
      )}

      {message ? <p className="text-sm text-slate-700">{message}</p> : null}
    </div>
  );
}
