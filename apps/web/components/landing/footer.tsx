import Link from "next/link";
import { Logo } from "@/components/brand/logo";

function SocialIcon({
  label,
  href,
  path,
}: {
  label: string;
  href: string;
  path: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="rounded-full border border-[var(--rt-forest)]/15 p-2 transition hover:bg-[var(--rt-forest)]/5"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d={path} />
      </svg>
    </a>
  );
}

const columns = [
  {
    title: "Platform",
    links: [
      { href: "/restaurants", label: "Discover Restaurants" },
      { href: "/reservations", label: "Reservations" },
      { href: "#for-restaurants", label: "For Restaurants" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "#home", label: "About" },
      { href: "#home", label: "Contact" },
      { href: "#how-it-works", label: "How It Works" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "#home", label: "Privacy Policy" },
      { href: "#home", label: "Terms & Conditions" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-[var(--rt-forest)]/10 bg-[var(--rt-cream)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-[var(--rt-charcoal)]/65">
            Every Table. Perfectly Managed.
          </p>
          <div className="mt-5 flex gap-3 text-[var(--rt-forest)]">
            <SocialIcon
              label="Instagram"
              href="https://instagram.com"
              path="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5.5A4.5 4.5 0 1 0 16.5 12 4.5 4.5 0 0 0 12 7.5zm6.2-.9a1.1 1.1 0 1 0 1.1 1.1 1.1 1.1 0 0 0-1.1-1.1zM12 9.2A2.8 2.8 0 1 1 9.2 12 2.8 2.8 0 0 1 12 9.2z"
            />
            <SocialIcon
              label="LinkedIn"
              href="https://linkedin.com"
              path="M4.98 3.5C4.98 4.88 3.88 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8.5h4V23h-4V8.5zM8.5 8.5h3.8v2h.1c.5-1 1.8-2.1 3.8-2.1 4 0 4.8 2.6 4.8 6V23h-4v-5.8c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1V23h-4V8.5z"
            />
            <SocialIcon
              label="Facebook"
              href="https://facebook.com"
              path="M14 8.2h2.5V5H14c-2.5 0-4.2 1.9-4.2 4.3V12H7v3.3h2.8V23h3.4v-7.7H16l.6-3.3h-3.2v-2.1c0-.9.3-1.7 1.6-1.7z"
            />
          </div>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-xs font-semibold tracking-[0.18em] text-[var(--rt-charcoal)]/45 uppercase">
              {column.title}
            </p>
            <ul className="mt-4 space-y-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-[var(--rt-charcoal)]/75 transition hover:text-[var(--rt-forest)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--rt-forest)]/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-[var(--rt-charcoal)]/50 sm:px-6 lg:px-8">
          © 2026 RestTab. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
