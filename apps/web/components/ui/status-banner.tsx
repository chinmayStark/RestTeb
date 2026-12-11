"use client";

type Props = {
  message: string | null;
  tone?: "info" | "success" | "error";
};

export function StatusBanner({ message, tone = "info" }: Props) {
  if (!message) return null;
  const styles =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : tone === "success"
        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
        : "border-[var(--border)] bg-white text-slate-700";
  return (
    <p className={`rounded-xl border px-3 py-2 text-sm ${styles}`} role="status">
      {message}
    </p>
  );
}
