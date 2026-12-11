import Link from "next/link";

type LogoProps = {
  href?: string;
  className?: string;
  light?: boolean;
};

export function Logo({ href = "/", className = "", light = false }: LogoProps) {
  const text = light ? "text-[#FCFBF8]" : "text-[var(--rt-forest)]";
  const icon = light ? "text-[var(--rt-gold)]" : "text-[var(--rt-emerald)]";

  const mark = (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden
        className={icon}
      >
        <rect
          x="4"
          y="12"
          width="24"
          height="3"
          rx="1.5"
          fill="currentColor"
        />
        <path
          d="M8 15v9M24 15v9M12 15v5M20 15v5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="16" cy="8" r="3" fill="currentColor" opacity="0.85" />
      </svg>
      <span
        className={`font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight ${text}`}
      >
        RestTab
      </span>
    </span>
  );

  if (!href) return mark;
  return (
    <Link href={href} className="inline-flex" aria-label="RestTab home">
      {mark}
    </Link>
  );
}
