import { ArrowDown, Building2, Cpu, Smartphone } from "lucide-react";
import { Reveal } from "./reveal";

const nodes = [
  {
    title: "Customer Booking Page",
    description: "Guests reserve from any device.",
    icon: Smartphone,
  },
  {
    title: "RestTab Reservation Engine",
    description: "Availability and allocation stay consistent.",
    icon: Cpu,
  },
  {
    title: "Restaurant Manager Dashboard",
    description: "Floor plan and staff views update live.",
    icon: Building2,
  },
];

export function RealTimeSection() {
  return (
    <section className="bg-[var(--rt-offwhite)] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--rt-forest)] sm:text-4xl">
              Always in Sync. Always in Control.
            </h2>
            <p className="mt-4 text-base text-[var(--rt-charcoal)]/70">
              When a reservation is made, table availability updates across
              connected devices. Managers and staff always have the latest seating
              information.
            </p>
          </div>
        </Reveal>

        <div className="mx-auto mt-12 flex max-w-xl flex-col items-center gap-3">
          {nodes.map((node, index) => (
            <Reveal key={node.title} delayMs={index * 100} className="w-full">
              <div className="rounded-3xl border border-[var(--rt-forest)]/10 bg-white px-6 py-5 shadow-sm">
                <div className="flex items-start gap-4">
                  <span className="rounded-2xl bg-[var(--rt-forest)]/8 p-3 text-[var(--rt-emerald)]">
                    <node.icon size={20} />
                  </span>
                  <div>
                    <h3 className="font-semibold text-[var(--rt-forest)]">
                      {node.title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--rt-charcoal)]/65">
                      {node.description}
                    </p>
                  </div>
                </div>
              </div>
              {index < nodes.length - 1 ? (
                <div className="flex justify-center py-1 text-[var(--rt-gold)]">
                  <ArrowDown size={18} className="rt-pulse" />
                </div>
              ) : null}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
