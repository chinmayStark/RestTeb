import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Users } from "lucide-react";

export function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[var(--rt-cream)] pt-24 sm:pt-28"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(40,122,90,0.12),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(214,168,95,0.14),transparent_45%)]" />

      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 pb-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:px-8 lg:pb-24">
        <div className="max-w-xl">
          <p className="mb-4 text-xs font-semibold tracking-[0.22em] text-[var(--rt-emerald)] uppercase">
            RestTab
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl leading-[1.08] font-semibold tracking-tight text-[var(--rt-forest)] sm:text-5xl lg:text-[3.4rem]">
            Your Table Is Just a Click Away.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-[var(--rt-charcoal)]/70 sm:text-lg">
            Discover exceptional dining experiences, reserve your perfect table,
            and enjoy seamless hospitality with RestTab.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/restaurants"
              className="rt-btn-primary rounded-full bg-[var(--rt-forest)] px-6 py-3 text-sm font-semibold shadow-[0_14px_40px_-16px_rgba(21,61,50,0.7)] transition hover:bg-[var(--rt-emerald)]"
            >
              Explore Restaurants
            </Link>
            <Link
              href="/register"
              className="rounded-full border border-[var(--rt-forest)]/20 bg-white/70 px-6 py-3 text-sm font-semibold text-[var(--rt-forest)] backdrop-blur transition hover:border-[var(--rt-forest)]/40 hover:bg-white"
            >
              Manage Your Restaurant
            </Link>
          </div>
          <p className="mt-6 text-sm text-[var(--rt-charcoal)]/55">
            Discover restaurants. Reserve effortlessly. Manage smarter.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-40px_rgba(21,61,50,0.55)] sm:aspect-[5/6]">
            <Image
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80"
              alt="Elegant restaurant dining room"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 480px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--rt-forest)]/35 via-transparent to-transparent" />
          </div>

          <div className="rt-float absolute top-6 -left-2 z-10 w-[min(100%,240px)] rounded-2xl border border-white/60 bg-white/95 p-4 shadow-xl backdrop-blur sm:-left-6">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-full bg-[var(--rt-emerald)]/15 p-1.5 text-[var(--rt-emerald)]">
                <CheckCircle2 size={18} />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-wide text-[var(--rt-emerald)] uppercase">
                  Reservation Confirmed
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--rt-charcoal)]">
                  Tonight · 7:30 PM
                </p>
                <p className="text-sm text-[var(--rt-charcoal)]/65">
                  4 Guests · Table T12
                </p>
              </div>
            </div>
          </div>

          <div className="rt-float-delayed absolute right-0 -bottom-4 z-10 w-[min(100%,220px)] rounded-2xl border border-white/60 bg-[var(--rt-forest)] p-4 text-[var(--rt-offwhite)] shadow-xl sm:right-4 sm:bottom-8">
            <div className="flex items-center gap-2 text-[var(--rt-gold)]">
              <Users size={16} />
              <p className="text-xs font-semibold tracking-wide uppercase">
                Live Table Availability
              </p>
            </div>
            <p className="mt-2 text-2xl font-semibold">12 Tables</p>
            <p className="text-sm text-white/70">Available right now</p>
          </div>
        </div>
      </div>
    </section>
  );
}
