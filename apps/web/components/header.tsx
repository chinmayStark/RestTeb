import Link from "next/link";
import { auth } from "@/auth";
import { logout } from "@/app/actions/auth";
import { Logo } from "@/components/brand/logo";

export async function Header() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--rt-forest)]/10 bg-[var(--rt-cream)]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/restaurants"
            className="rounded-full px-3 py-2 text-sm font-medium text-[var(--rt-charcoal)]/75 transition hover:bg-[var(--rt-forest)]/5 hover:text-[var(--rt-forest)]"
          >
            Restaurants
          </Link>
          {session?.user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-full px-3 py-2 text-sm font-medium text-[var(--rt-charcoal)]/75 transition hover:bg-[var(--rt-forest)]/5"
              >
                Dashboard
              </Link>
              <Link
                href="/reservations"
                className="hidden rounded-full px-3 py-2 text-sm font-medium text-[var(--rt-charcoal)]/75 transition hover:bg-[var(--rt-forest)]/5 sm:inline-flex"
              >
                Reservations
              </Link>
              <form action={logout}>
                <button
                  type="submit"
                  className="rounded-full border border-[var(--rt-forest)]/15 px-3 py-2 text-sm font-semibold text-[var(--rt-forest)] transition hover:bg-white"
                >
                  Logout
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-3 py-2 text-sm font-semibold text-[var(--rt-forest)]"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="rt-btn-primary rounded-full bg-[var(--rt-forest)] px-4 py-2 text-sm font-semibold transition hover:bg-[var(--rt-emerald)]"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
