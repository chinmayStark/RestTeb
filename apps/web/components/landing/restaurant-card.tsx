import Image from "next/image";
import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import type { MockRestaurant } from "@/data/restaurants";

type Props = {
  restaurant: MockRestaurant;
};

export function RestaurantCard({ restaurant }: Props) {
  return (
    <article className="group overflow-hidden rounded-3xl border border-[var(--rt-forest)]/8 bg-white shadow-[0_18px_40px_-32px_rgba(21,61,50,0.4)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_55px_-30px_rgba(21,61,50,0.45)]">
      <div className="relative aspect-[16/11] overflow-hidden">
        <Image
          src={restaurant.image}
          alt={restaurant.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[var(--rt-forest)] shadow-sm">
          {restaurant.availableTables} tables open
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-[var(--rt-forest)]">
              {restaurant.name}
            </h3>
            <p className="mt-1 text-sm text-[var(--rt-charcoal)]/65">
              {restaurant.cuisine} · {restaurant.priceRange}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--rt-gold)]/15 px-2.5 py-1 text-xs font-semibold text-[var(--rt-charcoal)]">
            <Star size={12} className="fill-[var(--rt-gold)] text-[var(--rt-gold)]" />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-[var(--rt-charcoal)]/60">
          <MapPin size={14} />
          {restaurant.location}
        </p>
        <Link
          href="/restaurants"
          className="mt-5 inline-flex rounded-full border border-[var(--rt-forest)]/15 px-4 py-2 text-sm font-semibold text-[var(--rt-forest)] transition hover:border-[var(--rt-forest)]/35 hover:bg-[var(--rt-forest)]/5"
        >
          Explore
        </Link>
      </div>
    </article>
  );
}
