import Link from "next/link";
import { Reveal } from "./reveal";

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-[var(--rt-forest)] py-20 sm:py-24">
      <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-[var(--rt-gold)]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-10 size-80 rounded-full bg-[var(--rt-emerald)]/25 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--rt-offwhite)] sm:text-4xl">
            Better Reservations. Better Hospitality.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/70">
            Whether you&apos;re looking for your next dining experience or managing
            a restaurant, RestTab brings everything together.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/restaurants"
              className="rounded-full bg-[var(--rt-gold)] px-6 py-3 text-sm font-semibold text-[var(--rt-charcoal)] transition hover:brightness-110"
            >
              Explore Restaurants
            </Link>
            <Link
              href="/register"
              className="rt-btn-primary rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold backdrop-blur transition hover:bg-white/10"
            >
              Join as a Restaurant
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
