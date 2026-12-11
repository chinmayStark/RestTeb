import Link from "next/link";
import { Check } from "lucide-react";
import { Reveal } from "./reveal";

const features = [
  "Visual restaurant floor-plan designer",
  "Drag-and-drop table arrangement",
  "Live reservation synchronization",
  "Smart table allocation",
  "Walk-in management",
  "Staff and waiter management",
  "Restaurant occupancy monitoring",
];

const tables = [
  { id: "T1", state: "available", x: "12%", y: "18%", shape: "round" },
  { id: "T2", state: "reserved", x: "38%", y: "16%", shape: "rect" },
  { id: "T3", state: "occupied", x: "64%", y: "20%", shape: "round" },
  { id: "T4", state: "available", x: "18%", y: "48%", shape: "rect" },
  { id: "T5", state: "occupied", x: "46%", y: "52%", shape: "round" },
  { id: "T6", state: "available", x: "72%", y: "50%", shape: "rect" },
  { id: "T7", state: "reserved", x: "30%", y: "78%", shape: "round" },
  { id: "T8", state: "available", x: "58%", y: "76%", shape: "rect" },
] as const;

const stateClass = {
  available: "bg-emerald-400/90 border-emerald-200",
  reserved: "bg-amber-300/90 border-amber-100",
  occupied: "bg-rose-400/90 border-rose-200",
};

export function RestaurantOwnerSection() {
  return (
    <section id="for-restaurants" className="bg-[var(--rt-cream)] py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
        <Reveal>
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[var(--rt-emerald)] uppercase">
              For restaurants
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--rt-forest)] sm:text-4xl">
              Your Restaurant. Your Tables. Your Control.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--rt-charcoal)]/70">
              Run your restaurant more efficiently with intelligent table
              management, real-time availability and a visual floor-plan editor.
            </p>
            <ul className="mt-7 space-y-3">
              {features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm text-[var(--rt-charcoal)]/80"
                >
                  <span className="mt-0.5 rounded-full bg-[var(--rt-emerald)]/15 p-1 text-[var(--rt-emerald)]">
                    <Check size={14} />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              href="/register?type=restaurant"
              className="rt-btn-primary mt-8 inline-flex rounded-full bg-[var(--rt-forest)] px-6 py-3 text-sm font-semibold transition hover:bg-[var(--rt-emerald)]"
            >
              Restaurant Registration
            </Link>
          </div>
        </Reveal>

        <Reveal delayMs={120}>
          <div className="rounded-[2rem] border border-[var(--rt-forest)]/10 bg-[var(--rt-charcoal)] p-4 shadow-[0_40px_80px_-40px_rgba(34,41,35,0.7)] sm:p-5">
            <div className="mb-4 flex items-center justify-between px-1">
              <div>
                <p className="text-xs tracking-wide text-white/50 uppercase">
                  Manager dashboard
                </p>
                <p className="text-sm font-semibold text-white">Demo Bistro Floor</p>
              </div>
              <div className="flex gap-3 text-[10px] text-white/70">
                <span className="inline-flex items-center gap-1">
                  <i className="size-2 rounded-full bg-emerald-400" /> Available
                </span>
                <span className="inline-flex items-center gap-1">
                  <i className="size-2 rounded-full bg-amber-300" /> Reserved
                </span>
                <span className="inline-flex items-center gap-1">
                  <i className="size-2 rounded-full bg-rose-400" /> Occupied
                </span>
              </div>
            </div>

            <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-[linear-gradient(145deg,#1b2e28,#243830)]">
              <div className="absolute inset-4 rounded-xl border border-dashed border-white/10" />
              {tables.map((table) => (
                <div
                  key={table.id}
                  className={`absolute flex items-center justify-center border text-[10px] font-semibold text-[var(--rt-charcoal)] shadow-lg ${
                    table.shape === "round" ? "size-12 rounded-full" : "h-10 w-14 rounded-xl"
                  } ${stateClass[table.state]}`}
                  style={{ left: table.x, top: table.y }}
                >
                  {table.id}
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { label: "Tonight", value: "28 covers" },
                { label: "Walk-ins", value: "4 waiting" },
                { label: "Occupancy", value: "72%" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl bg-white/5 px-3 py-2 text-white"
                >
                  <p className="text-[10px] tracking-wide text-white/45 uppercase">
                    {stat.label}
                  </p>
                  <p className="text-sm font-semibold">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
