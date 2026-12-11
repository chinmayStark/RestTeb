import Link from "next/link";
import { listRestaurants, prisma } from "@repo/database";

export const dynamic = "force-dynamic";

export default async function RestaurantsPage() {
  const restaurants = await listRestaurants(prisma);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold text-slate-900">Restaurants</h1>
      <p className="mt-2 text-[var(--muted)]">Browse and book a table.</p>

      <ul className="mt-8 space-y-4">
        {restaurants.map((r) => (
          <li key={r.id}>
            <Link
              href={`/restaurants/${r.id}`}
              className="block rounded-2xl border border-[var(--border)] bg-white p-5 transition hover:border-teal-300"
            >
              <h2 className="text-xl font-semibold text-slate-900">{r.name}</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">{r.address}</p>
              <p className="mt-2 text-sm text-slate-700">
                Open {r.openingTime} – {r.closingTime}
              </p>
            </Link>
          </li>
        ))}
        {restaurants.length === 0 ? (
          <li className="text-sm text-[var(--muted)]">
            No restaurants yet. Run the seed script or create one from the manager
            page.
          </li>
        ) : null}
      </ul>
    </main>
  );
}
