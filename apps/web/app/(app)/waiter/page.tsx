import { redirect } from "next/navigation";
import { listMembershipsForUser, prisma } from "@repo/database";
import { auth } from "@/auth";
import { WaiterClient } from "./waiter-client";

export const dynamic = "force-dynamic";

export default async function WaiterPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const memberships = await listMembershipsForUser(prisma, session.user.id);
  const staff = memberships.filter(
    (m) =>
      m.role === "WAITER" || m.role === "MANAGER" || m.role === "OWNER",
  );

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Waiter</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Seat guests, release tables, and handle walk-ins.
      </p>
      <WaiterClient
        memberships={staff.map((m) => ({
          restaurantId: m.restaurantId,
          restaurantName: m.restaurant.name,
          role: m.role,
        }))}
      />
    </main>
  );
}
