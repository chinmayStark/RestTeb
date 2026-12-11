import Link from "next/link";
import { redirect } from "next/navigation";
import { listMembershipsForUser, prisma } from "@repo/database";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const memberships = await listMembershipsForUser(prisma, session.user.id);
  const isStaff = memberships.some(
    (m) => m.role === "WAITER" || m.role === "MANAGER" || m.role === "OWNER",
  );
  const isManager = memberships.some(
    (m) => m.role === "MANAGER" || m.role === "OWNER",
  );

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold">
        Hello, {session.user.name ?? "guest"}
      </h1>
      <p className="mt-2 text-[var(--muted)]">{session.user.email}</p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Link href="/restaurants" className="rounded-2xl border bg-white p-5">
          <h2 className="font-semibold">Browse restaurants</h2>
          <p className="text-sm text-[var(--muted)]">Book a table</p>
        </Link>
        <Link href="/reservations" className="rounded-2xl border bg-white p-5">
          <h2 className="font-semibold">My reservations</h2>
          <p className="text-sm text-[var(--muted)]">View and cancel</p>
        </Link>
        <Link href="/manager" className="rounded-2xl border bg-white p-5">
          <h2 className="font-semibold">
            {isManager ? "Restaurant Manager" : "Restaurant Registration"}
          </h2>
          <p className="text-sm text-[var(--muted)]">
            {isManager
              ? "Tables, staff, reservations, floor plan"
              : "Register your restaurant name and become the owner"}
          </p>
        </Link>
        {isStaff ? (
          <Link href="/waiter" className="rounded-2xl border bg-white p-5">
            <h2 className="font-semibold">Waiter dashboard</h2>
            <p className="text-sm text-[var(--muted)]">Seat and release tables</p>
          </Link>
        ) : null}
      </div>

      {memberships.length > 0 ? (
        <div className="mt-8">
          <h2 className="font-semibold">Your restaurant roles</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {memberships.map((m) => (
              <li key={m.id}>
                {m.restaurant.name}: {m.role}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </main>
  );
}
