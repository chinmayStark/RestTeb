"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";

const links = [
  { href: "#home", label: "Home" },
  { href: "#discover", label: "Discover Restaurants" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#for-restaurants", label: "For Restaurants" },
];

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[var(--rt-forest)]/10 bg-[var(--rt-cream)]/85 shadow-sm backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:h-[4.25rem] sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[var(--rt-charcoal)]/75 transition hover:text-[var(--rt-forest)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/login"
            className="rounded-full px-4 py-2 text-sm font-semibold text-[var(--rt-forest)] transition hover:bg-[var(--rt-forest)]/5"
          >
            Log In
          </Link>
          <Link
            href="/register"
            className="rt-btn-primary rounded-full bg-[var(--rt-forest)] px-5 py-2.5 text-sm font-semibold shadow-[0_10px_30px_-12px_rgba(21,61,50,0.65)] transition hover:bg-[var(--rt-emerald)]"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex rounded-full border border-[var(--rt-forest)]/15 p-2 text-[var(--rt-forest)] lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-[var(--rt-forest)]/10 bg-[var(--rt-cream)] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-medium text-[var(--rt-charcoal)]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-[var(--rt-forest)]/10 pt-3">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="rounded-full px-4 py-2.5 text-center text-sm font-semibold text-[var(--rt-forest)]"
            >
              Log In
            </Link>
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="rt-btn-primary rounded-full bg-[var(--rt-forest)] px-4 py-2.5 text-center text-sm font-semibold"
            >
              Get Started
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
