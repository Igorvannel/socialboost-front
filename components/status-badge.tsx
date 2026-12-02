import { Badge } from "@/components/ui/badge";
import { STATUS_INFO } from "@/lib/catalog";
import type { OrderStatus } from "@/lib/types";
import { CheckCircle2, Clock, Hourglass, Loader2, PieChart, XCircle } from "lucide-react";

const LOOK: Record<OrderStatus, { variant: "gray" | "blue" | "green" | "red" | "amber"; icon: React.ElementType }> = {
  // queued = paid, waiting for the provider (top-up / outage): the customer just sees it being prepared.
  queued: { variant: "gray", icon: Hourglass },
  pending: { variant: "gray", icon: Clock },
  in_progress: { variant: "blue", icon: Loader2 },
  completed: { variant: "green", icon: CheckCircle2 },
  partial: { variant: "amber", icon: PieChart },
  canceled: { variant: "red", icon: XCircle },
};

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const { variant, icon: Icon } = LOOK[status] ?? LOOK.pending;
  const label = STATUS_INFO[status]?.label ?? STATUS_INFO.pending.label;
  return (
    <Badge variant={variant} className={className}>
      <Icon className={status === "in_progress" ? "h-3 w-3 animate-spin motion-reduce:animate-none" : "h-3 w-3"} aria-hidden />
      {label}
    </Badge>
  );
}
