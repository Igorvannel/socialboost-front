import { formatFCFA } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function PriceTag({ amount, className }: { amount: number; className?: string }) {
  return <span className={cn("font-semibold tabular-nums text-brand-navy", className)}>{formatFCFA(amount)}</span>;
}
