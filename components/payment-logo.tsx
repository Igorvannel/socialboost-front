import { cn } from "@/lib/utils";

/** Payment method marks (simplified, brand colours): COLLECT_MTN, COLLECT_ORANGE, SMARTPAY. */
export function PaymentLogo({ code, className }: { code: string; className?: string }) {
  const base = cn("flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl", className);
  if (code === "COLLECT_MTN") {
    return (
      <span className={cn(base, "bg-[#FFCC00]")} aria-label="MTN">
        <svg viewBox="0 0 44 44" className="h-full w-full" aria-hidden>
          <ellipse cx="22" cy="22" rx="17" ry="11" fill="none" stroke="#000" strokeWidth="2.2" />
          <text x="22" y="26.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="12" fill="#000">MTN</text>
        </svg>
      </span>
    );
  }
  if (code === "COLLECT_ORANGE") {
    return (
      <span className={cn(base, "bg-black")} aria-label="Orange">
        <svg viewBox="0 0 44 44" className="h-full w-full" aria-hidden>
          <rect x="9" y="9" width="26" height="26" fill="#FF7900" />
          <text x="22" y="31" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="7.5" fill="#fff">orange</text>
        </svg>
      </span>
    );
  }
  return (
    <span className={cn(base, "bg-brand-navy")} aria-label="SmartPay">
      <svg viewBox="0 0 44 44" className="h-full w-full" aria-hidden>
        <path d="M14 27.5c1.6 1.6 4 2.5 6.9 2.5 4.4 0 7.1-2 7.1-5.2 0-6.6-12.6-3.9-12.6-9.2 0-1.9 1.8-3.2 4.7-3.2 2.2 0 4 .7 5.4 1.9"
          fill="none" stroke="#14B8A6" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  );
}
