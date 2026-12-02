"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, ExternalLink, Loader2, RefreshCw, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PlatformIcon, platformLabel } from "@/components/platform-icon";
import { StatusBadge } from "@/components/status-badge";
import { api } from "@/lib/api";
import { STATUS_INFO, isOpenStatus } from "@/lib/catalog";
import { LEGAL } from "@/lib/ecosystem";
import type { OrderHistoryItem } from "@/lib/types";
import { formatDate, formatFCFA, formatNumber } from "@/lib/utils";

/** How much was delivered, from the provider's counters (remains = still to deliver). */
export function deliveredOf(o: OrderHistoryItem): number | null {
  if (o.status === "completed") return o.quantity;
  if (o.remains == null) return null;
  return Math.max(0, Math.min(o.quantity, o.quantity - o.remains));
}

export function OrderProgress({ order, className }: { order: OrderHistoryItem; className?: string }) {
  const delivered = deliveredOf(order);
  if (delivered == null || order.status === "canceled") return null;
  const pct = Math.round((delivered / Math.max(1, order.quantity)) * 100);
  return (
    <div className={className}>
      <div className="flex justify-between text-xs text-brand-gray">
        <span>Livré : {formatNumber(delivered)} / {formatNumber(order.quantity)}</span>
        <span className="font-medium text-brand-navy">{pct} %</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-gray-light/70" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progression de la livraison">
        <div className={`h-full rounded-full ${order.status === "completed" ? "bg-brand-green" : "bg-brand-blue"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** Order detail: status explained, delivery progress, link, refunds, and "refresh now" for running orders. */
export function OrderDetailDialog({
  order,
  open,
  onOpenChange,
}: {
  order: OrderHistoryItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const qc = useQueryClient();
  const live = useQuery({
    queryKey: ["orders", "detail", order?.id],
    queryFn: () => api.get<OrderHistoryItem>(`/api/orders/${order!.id}/status`),
    enabled: false,
  });
  const o = live.data && live.data.id === order?.id ? live.data : order;
  if (!o) return null;
  const info = STATUS_INFO[o.status] ?? STATUS_INFO.pending;

  async function refresh() {
    const r = await live.refetch();
    if (r.data) {
      qc.invalidateQueries({ queryKey: ["orders", "history"] });
      if (r.data.refundedAmount !== o?.refundedAmount) qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success(`Statut à jour : ${STATUS_INFO[r.data.status]?.label ?? r.data.status}`);
    } else if (r.error) {
      toast.error("Impossible d'actualiser pour le moment. Réessayez dans un instant.");
    }
  }

  const reorder = `/services?service=${encodeURIComponent(o.serviceId ?? "")}&link=${encodeURIComponent(o.link)}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex items-center gap-2 text-xs text-brand-gray">
            <PlatformIcon platform={o.platform} className="h-4 w-4" />
            {platformLabel(o.platform)}
          </div>
          <DialogTitle>{o.service}</DialogTitle>
          <DialogDescription className="font-mono text-xs">N° {o.orderNumber}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-xl bg-brand-offwhite p-4">
            <div className="flex items-center justify-between gap-3">
              <StatusBadge status={o.status} />
              {isOpenStatus(o.status) && o.status !== "queued" && (
                <Button size="sm" variant="ghost" onClick={refresh} disabled={live.isFetching} className="-mr-2 h-8">
                  {live.isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  Actualiser
                </Button>
              )}
            </div>
            <p className="mt-2 text-sm text-brand-navy">{info.help}</p>
            <OrderProgress order={o} className="mt-3" />
          </div>

          <dl className="divide-y divide-brand-gray-light/70 text-sm">
            <Row label="Quantité" value={formatNumber(o.quantity)} />
            <Row label="Payé" value={formatFCFA(o.cost)} />
            {o.refundedAmount > 0 && <Row label="Remboursé sur votre solde" value={`+ ${formatFCFA(o.refundedAmount)}`} tone="green" />}
            {o.startCount != null && <Row label="Compteur au départ" value={formatNumber(o.startCount)} />}
            <Row label="Passée le" value={formatDate(o.createdAt)} />
            {o.updatedAt && <Row label="Dernière mise à jour" value={formatDate(o.updatedAt)} />}
          </dl>

          <div>
            <p className="text-xs font-medium text-brand-gray">Lien commandé</p>
            <div className="mt-1 flex items-center gap-1 rounded-xl border border-brand-gray-light px-3 py-2">
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-brand-navy">{o.link}</span>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 shrink-0"
                aria-label="Copier le lien"
                onClick={() => navigator.clipboard?.writeText(o.link).then(() => toast.success("Lien copié"), () => undefined)}
              >
                <Copy className="h-4 w-4" />
              </Button>
              {/^https?:\/\//.test(o.link) && (
                <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" asChild>
                  <a href={o.link} target="_blank" rel="noopener noreferrer" aria-label="Ouvrir le lien">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              )}
            </div>
          </div>

          <p className="text-xs text-brand-gray">
            Un souci avec cette commande ?{" "}
            <a href={LEGAL.contact} className="font-medium text-brand-blue hover:underline" target="_blank" rel="noopener">
              Contactez-nous
            </a>{" "}
            en indiquant le n° {o.orderNumber}.
          </p>

          {o.serviceId && (
            <Button asChild variant="outline" className="w-full">
              <Link href={reorder} onClick={() => onOpenChange(false)}>
                <RotateCcw className="h-4 w-4" /> Commander à nouveau
              </Link>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "green" }) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <dt className="text-brand-gray">{label}</dt>
      <dd className={`text-right font-medium ${tone === "green" ? "text-brand-green-dark" : "text-brand-navy"}`}>{value}</dd>
    </div>
  );
}
