import Link from "next/link";
import { auth } from "@/auth";
import { Logo } from "@/components/brand/logo";

export async function Footer() {
  const session = await auth();

  return (
    <footer className="mt-auto border-t border-[var(--rt-forest)]/10 bg-[var(--rt-cream)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-[var(--rt-charcoal)]/60 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <Logo />
          <p className="mt-2">Every Table. Perfectly Managed.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link href="/restaurants" className="hover:text-[var(--rt-forest)]">
            Discover
          </Link>
          {session?.user ? (
            <>
              <Link href="/dashboard" className="hover:text-[var(--rt-forest)]">
                Dashboard
              </Link>
              <Link href="/reservations" className="hover:text-[var(--rt-forest)]">
                Reservations
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-[var(--rt-forest)]">
                Log In
              </Link>
              <Link href="/register" className="hover:text-[var(--rt-forest)]">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
