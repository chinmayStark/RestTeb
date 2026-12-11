import Link from "next/link";
import { redirect } from "next/navigation";
import { listReservations, prisma } from "@repo/database";
import { auth } from "@/auth";
import { CancelButton } from "./cancel-button";

export const dynamic = "force-dynamic";

export default async function ReservationsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const reservations = await listReservations(prisma, session.user.id, {
    customerId: session.user.id,
  });

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">My reservations</h1>
      <ul className="mt-6 space-y-3">
        {reservations.map((r) => (
          <li
            key={r.id}
            className="rounded-2xl border border-[var(--border)] bg-white p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{r.restaurant.name}</p>
                <p className="text-sm text-[var(--muted)]">
                  {r.reservationNumber} · {r.status}
                </p>
                <p className="mt-1 text-sm">
                  {new Date(r.startAt).toLocaleString()} –{" "}
                  {new Date(r.endAt).toLocaleTimeString()} · {r.guestCount} guests
                </p>
                <p className="text-sm">
                  Tables:{" "}
                  {r.bookingSlots.map((s) => s.table.tableNumber).join(", ") || "—"}
                </p>
              </div>
              {r.status !== "CANCELLED" && r.status !== "COMPLETED" ? (
                <CancelButton reservationId={r.id} />
              ) : null}
            </div>
          </li>
        ))}
        {reservations.length === 0 ? (
          <li className="text-sm text-[var(--muted)]">
            No reservations yet.{" "}
            <Link href="/restaurants" className="text-[var(--accent)]">
              Browse restaurants
            </Link>
          </li>
        ) : null}
      </ul>
    </main>
  );
}
