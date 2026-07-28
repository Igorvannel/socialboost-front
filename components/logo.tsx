import { cn } from "@/lib/utils";

/**
 * Symbole SocialBoost : une bulle de discussion contenant un mini graphique
 * de croissance dont la dernière barre se prolonge en flèche ascendante.
 * `variant="mono"` pour un usage sur fond sombre ou en un seul ton.
 */
export function LogoMark({
  className,
  variant = "color",
}: {
  className?: string;
  variant?: "color" | "mono";
}) {
  const bubble = variant === "mono" ? "currentColor" : "#0D1426";
  const accent = variant === "mono" ? "currentColor" : "#2563EB";

  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn("h-8 w-8", className)} aria-hidden="true">
      <path
        d="M20 4C10.6 4 3 10.6 3 18.8c0 4.6 2.4 8.7 6.2 11.4-.2 1.9-1 3.9-2.4 5.6a.6.6 0 0 0 .6 1c3.1-.6 5.7-1.9 7.7-3.5 1.6.4 3.3.7 5 .7 9.4 0 17-6.6 17-14.8C37 10.6 29.4 4 20 4Z"
        fill={bubble}
      />
      <rect x="11.5" y="21" width="3.4" height="7" rx="1" fill="#F8FAFC" opacity="0.9" />
      <rect x="17" y="17" width="3.4" height="11" rx="1" fill="#F8FAFC" opacity="0.9" />
      <path
        d="M22.5 20.5 27 15l3.6 3.4 5.4-6.4"
        stroke={accent}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M31.5 11.6h4.5v4.5" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("text-lg font-semibold tracking-tight", dark ? "text-white" : "text-brand-navy")}>
        Social<span className="text-brand-blue">Boost</span>
      </span>
    </div>
  );
}
