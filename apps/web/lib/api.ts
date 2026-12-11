import { DomainError } from "@repo/database";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { auth } from "@/auth";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function requireSessionUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new DomainError(401, "Unauthorized");
  }
  return session.user as { id: string; name?: string | null; email?: string | null };
}

function isDomainError(err: unknown): err is DomainError {
  if (err instanceof DomainError) return true;
  // Turbopack can duplicate the class across chunks; duck-type as fallback.
  return (
    typeof err === "object" &&
    err !== null &&
    (err as { name?: string }).name === "DomainError" &&
    typeof (err as { statusCode?: unknown }).statusCode === "number" &&
    typeof (err as { message?: unknown }).message === "string"
  );
}

export function handleRouteError(err: unknown) {
  if (isDomainError(err)) {
    return jsonError(err.message, err.statusCode);
  }
  if (err instanceof ZodError) {
    return jsonError(err.issues[0]?.message ?? "Invalid input", 400);
  }
  console.error("[api]", err);
  const detail =
    process.env.NODE_ENV !== "production" && err instanceof Error
      ? err.message
      : "Internal server error";
  return jsonError(detail, 500);
}

export async function emitSocketEvents(
  emits: Array<{ event: string; rooms: string[]; data: Record<string, unknown> }>,
) {
  const base = process.env.EXPRESS_URL ?? "http://localhost:4000";
  const secret = process.env.INTERNAL_EMIT_SECRET;
  if (!secret || emits.length === 0) return;

  try {
    await fetch(`${base}/api/v1/internal/emit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": secret,
      },
      body: JSON.stringify({ emits }),
    });
  } catch (err) {
    console.error("[emit] failed to notify socket server", err);
  }
}
