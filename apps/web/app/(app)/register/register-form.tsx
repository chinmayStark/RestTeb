"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  registerWithCredentials,
  type AuthFormState,
} from "@/app/actions/auth";

const initialState: AuthFormState = {};

export function RegisterForm() {
  const [state, action, pending] = useActionState(
    registerWithCredentials,
    initialState,
  );

  return (
    <div className="w-full max-w-md space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-8 shadow-sm">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Register
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Create an account to reach your dashboard.
        </p>
      </div>

      {state.error ? (
        <p
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-[var(--danger)]"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}

      <form action={action} className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-slate-700">Name</span>
          <input
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Your name"
            className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm outline-none ring-[var(--accent)] transition focus:ring-2"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-slate-700">Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm outline-none ring-[var(--accent)] transition focus:ring-2"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-slate-700">Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            placeholder="At least 6 characters"
            className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm outline-none ring-[var(--accent)] transition focus:ring-2"
          />
        </label>

        <button
          type="submit"
          disabled={pending}
          className="rt-btn-primary w-full rounded-xl bg-[var(--rt-forest)] px-4 py-2.5 text-sm font-semibold transition hover:bg-[var(--rt-emerald)] disabled:opacity-60"
        >
          {pending ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="text-center text-sm text-[var(--muted)]">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-[var(--accent)]">
          Login
        </Link>
      </p>
    </div>
  );
}
