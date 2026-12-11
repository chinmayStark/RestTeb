import Link from "next/link";
import { redirect } from "next/navigation";
import { listMembershipsForUser, prisma } from "@repo/database";
import { auth } from "@/auth";
import { FloorPlanEditor } from "@/components/floor-plan/floor-plan-editor";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ restaurantId: string }> };

export default async function FloorPlanPage({ params }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { restaurantId } = await params;
  const memberships = await listMembershipsForUser(prisma, session.user.id);
  const membership = memberships.find((m) => m.restaurantId === restaurantId);
  if (!membership || (membership.role !== "OWNER" && membership.role !== "MANAGER")) {
    redirect("/dashboard");
  }

  const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
  if (!restaurant) redirect("/dashboard");

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted)]">
            <Link href="/manager" className="underline-offset-2 hover:underline">
              Manager
            </Link>{" "}
            / Floor plan
          </p>
          <h1 className="text-3xl font-semibold">{restaurant.name}</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Design tables and room elements. Drag to move, save to Postgres.
          </p>
        </div>
      </div>
      <FloorPlanEditor restaurantId={restaurantId} />
    </main>
  );
}
