import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/lib/types";
import { Clock, Loader2, CheckCircle2, AlertTriangle, XCircle, Hourglass } from "lucide-react";

const CONFIG: Record<OrderStatus, { label: string; variant: "gray" | "blue" | "green" | "red"; icon: React.ElementType }> = {
  // queued = paid, waiting for the provider (top-up / outage): the customer just sees it being prepared.
  queued: { label: "En préparation", variant: "gray", icon: Hourglass },
  pending: { label: "En attente", variant: "gray", icon: Clock },
  in_progress: { label: "En cours", variant: "blue", icon: Loader2 },
  completed: { label: "Terminée", variant: "green", icon: CheckCircle2 },
  partial: { label: "Partielle", variant: "red", icon: AlertTriangle },
  canceled: { label: "Annulée", variant: "red", icon: XCircle },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, variant, icon: Icon } = CONFIG[status] ?? CONFIG.pending;
  return (
    <Badge variant={variant}>
      <Icon className={cnIcon(status)} />
      {label}
    </Badge>
  );
}

function cnIcon(status: OrderStatus) {
  return status === "in_progress" ? "h-3 w-3 animate-spin" : "h-3 w-3";
}
