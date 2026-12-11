import { redirect } from "next/navigation";
import { listMembershipsForUser, prisma } from "@repo/database";
import { auth } from "@/auth";
import { ManagerClient } from "./manager-client";

export const dynamic = "force-dynamic";

export default async function ManagerPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const memberships = await listMembershipsForUser(prisma, session.user.id);
  const managed = memberships.filter(
    (m) => m.role === "OWNER" || m.role === "MANAGER",
  );

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Restaurant Manager</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Restaurant registration, tables, staff, reservations, waitlist, and floor plan.
      </p>
      <ManagerClient
        memberships={managed.map((m) => ({
          restaurantId: m.restaurantId,
          role: m.role,
          restaurantName: m.restaurant.name,
        }))}
      />
    </main>
  );
}
