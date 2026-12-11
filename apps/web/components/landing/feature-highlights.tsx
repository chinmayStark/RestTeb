import { CalendarDays, LayoutGrid, Radio } from "lucide-react";
import { Reveal } from "./reveal";

const features = [
  {
    title: "Effortless Reservations",
    description:
      "Discover restaurants, check available tables, and reserve your dining experience in seconds.",
    icon: CalendarDays,
  },
  {
    title: "Real-Time Table Availability",
    description:
      "See available tables instantly with live updates and seamless reservation synchronization.",
    icon: Radio,
  },
  {
    title: "Smart Seating Management",
    description:
      "Give restaurants the tools to organize tables, manage seating and maximize occupancy.",
    icon: LayoutGrid,
  },
];

export function FeatureHighlights() {
  return (
    <section className="bg-[var(--rt-offwhite)] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="max-w-2xl font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--rt-forest)] sm:text-4xl">
            Dining Made Simple. Management Made Smarter.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delayMs={index * 90}>
              <article className="group h-full rounded-3xl border border-[var(--rt-forest)]/8 bg-white p-7 shadow-[0_20px_50px_-36px_rgba(21,61,50,0.45)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-34px_rgba(21,61,50,0.5)]">
                <span className="inline-flex rounded-2xl bg-[var(--rt-forest)]/8 p-3 text-[var(--rt-emerald)] transition group-hover:bg-[var(--rt-forest)] group-hover:text-white">
                  <feature.icon size={22} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-[var(--rt-forest)]">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--rt-charcoal)]/70">
                  {feature.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
