import { notFound } from "next/navigation";
import { DomainError, getRestaurant, prisma } from "@repo/database";
import { BookingClient } from "./booking-client";

type Props = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export default async function RestaurantDetailPage({ params }: Props) {
  const { id } = await params;

  let restaurant;
  try {
    restaurant = await getRestaurant(prisma, id);
  } catch (err) {
    const is404 =
      (err instanceof DomainError && err.statusCode === 404) ||
      (typeof err === "object" &&
        err !== null &&
        (err as { name?: string; statusCode?: number }).name === "DomainError" &&
        (err as { statusCode?: number }).statusCode === 404);
    if (is404) notFound();
    throw err;
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold text-slate-900">{restaurant.name}</h1>
      <p className="mt-2 text-[var(--muted)]">
        {restaurant.description ?? "Reserve a table at this restaurant."}
      </p>
      <p className="mt-4 text-sm text-slate-700">{restaurant.address}</p>
      <p className="text-sm text-slate-700">
        {restaurant.phone} · {restaurant.email}
      </p>
      <p className="mt-2 text-sm">
        Hours {restaurant.openingTime} – {restaurant.closingTime}
      </p>

      <div className="mt-6">
        <h2 className="font-semibold">Tables</h2>
        {restaurant.tables.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--muted)]">
            Tables are not published yet. Check back soon.
          </p>
        ) : (
          <ul className="mt-2 grid gap-2 sm:grid-cols-3">
            {restaurant.tables.map((t) => (
              <li
                key={t.id}
                className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm"
              >
                {t.tableNumber} · {t.seatingCapacity} seats · {t.section}
              </li>
            ))}
          </ul>
        )}
      </div>

      <BookingClient restaurantId={restaurant.id} />
    </main>
  );
}
