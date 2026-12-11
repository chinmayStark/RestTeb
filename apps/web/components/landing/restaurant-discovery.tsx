"use client";

import { useMemo, useState } from "react";
import {
  cuisineOptions,
  locationOptions,
  mockRestaurants,
  priceOptions,
} from "@/data/restaurants";
import { RestaurantCard } from "./restaurant-card";
import { Reveal } from "./reveal";

export function RestaurantDiscovery() {
  const [cuisine, setCuisine] = useState("All");
  const [location, setLocation] = useState("All");
  const [price, setPrice] = useState<(typeof priceOptions)[number]>("All");
  const [availableOnly, setAvailableOnly] = useState(false);

  const filtered = useMemo(() => {
    return mockRestaurants.filter((r) => {
      if (cuisine !== "All" && r.cuisine !== cuisine) return false;
      if (location !== "All" && r.location !== location) return false;
      if (price !== "All" && r.priceRange !== price) return false;
      if (availableOnly && r.availableTables < 1) return false;
      return true;
    });
  }, [cuisine, location, price, availableOnly]);

  return (
    <section id="discover" className="bg-[var(--rt-cream)] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[var(--rt-emerald)] uppercase">
                Discover
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--rt-forest)] sm:text-4xl">
                Find Your Next Favorite Table.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[var(--rt-charcoal)]/65">
              Browse curated dining rooms with live-style availability signals.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="mt-8 flex flex-wrap gap-3 rounded-3xl border border-[var(--rt-forest)]/8 bg-white/80 p-4 shadow-sm backdrop-blur">
            <label className="text-xs font-semibold tracking-wide text-[var(--rt-charcoal)]/55 uppercase">
              Cuisine
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="mt-1 block rounded-xl border border-[var(--rt-forest)]/12 bg-white px-3 py-2 text-sm font-medium text-[var(--rt-forest)]"
              >
                {cuisineOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold tracking-wide text-[var(--rt-charcoal)]/55 uppercase">
              Location
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 block rounded-xl border border-[var(--rt-forest)]/12 bg-white px-3 py-2 text-sm font-medium text-[var(--rt-forest)]"
              >
                {locationOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold tracking-wide text-[var(--rt-charcoal)]/55 uppercase">
              Price
              <select
                value={price}
                onChange={(e) =>
                  setPrice(e.target.value as (typeof priceOptions)[number])
                }
                className="mt-1 block rounded-xl border border-[var(--rt-forest)]/12 bg-white px-3 py-2 text-sm font-medium text-[var(--rt-forest)]"
              >
                {priceOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-end gap-2 pb-2 text-sm font-medium text-[var(--rt-forest)]">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="size-4 rounded border-[var(--rt-forest)]/30"
              />
              Available tables
            </label>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((restaurant, index) => (
            <Reveal key={restaurant.id} delayMs={(index % 3) * 70}>
              <RestaurantCard restaurant={restaurant} />
            </Reveal>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="mt-8 text-center text-sm text-[var(--rt-charcoal)]/60">
            No restaurants match these filters. Try widening your search.
          </p>
        ) : null}
      </div>
    </section>
  );
}
