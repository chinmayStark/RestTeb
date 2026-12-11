import { Compass, PartyPopper, TableProperties } from "lucide-react";
import { Reveal } from "./reveal";

const steps = [
  {
    step: "01",
    title: "Discover",
    description:
      "Explore restaurants and find the perfect place for your occasion.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Choose Your Table",
    description: "Select your preferred date, time and number of guests.",
    icon: TableProperties,
  },
  {
    step: "03",
    title: "Enjoy Your Experience",
    description:
      "Receive your confirmation and arrive knowing your table is ready.",
    icon: PartyPopper,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[var(--rt-offwhite)] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="max-w-2xl font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--rt-forest)] sm:text-4xl">
            Your Next Great Meal Is Three Steps Away.
          </h2>
        </Reveal>

        <div className="relative mt-14 grid gap-6 md:grid-cols-3">
          <div className="pointer-events-none absolute top-16 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-transparent via-[var(--rt-gold)]/50 to-transparent md:block" />
          {steps.map((item, index) => (
            <Reveal key={item.step} delayMs={index * 100}>
              <article className="relative rounded-3xl border border-[var(--rt-forest)]/8 bg-white p-7 text-center shadow-sm">
                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[var(--rt-forest)] text-[var(--rt-offwhite)] shadow-lg">
                  <item.icon size={22} />
                </span>
                <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-[var(--rt-gold)] uppercase">
                  Step {item.step}
                </p>
                <h3 className="mt-2 text-xl font-semibold text-[var(--rt-forest)]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--rt-charcoal)]/70">
                  {item.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
