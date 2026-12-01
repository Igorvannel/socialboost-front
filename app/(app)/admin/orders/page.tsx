"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { PlatformIcon } from "@/components/platform-icon";
import { EmptyState } from "@/components/empty-state";
import { RowSkeleton } from "@/components/loading-skeleton";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { AdminOrder, OrderStatus, Page, QueueSummary, RelaunchResult } from "@/lib/types";
import { Loader2, RotateCcw, Undo2, ListOrdered, ShieldAlert, Inbox } from "lucide-react";

const FILTERS: { value: "" | OrderStatus; label: string }[] = [
  { value: "queued", label: "File d'attente" },
  { value: "", label: "Toutes" },
  { value: "pending", label: "En attente" },
  { value: "in_progress", label: "En cours" },
  { value: "completed", label: "Terminées" },
  { value: "partial", label: "Partielles" },
  { value: "canceled", label: "Annulées" },
];

const REASONS: Record<string, { label: string; help: string }> = {
  FUNDS: { label: "Solde fournisseur", help: "Rechargez le fournisseur puis relancez." },
  UNREACHABLE: { label: "Fournisseur injoignable", help: "Relance automatique toutes les 10 minutes." },
  UNCERTAIN: {
    label: "À vérifier",
    help: "Le fournisseur a peut-être déjà reçu la commande. Vérifiez sur son site avant de forcer, sinon elle serait livrée deux fois.",
  },
};

export default function AdminOrdersPage() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<"" | OrderStatus>("queued");
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "orders"] });

  const { data: summary } = useQuery({
    queryKey: ["admin", "orders", "summary"],
    queryFn: () => api.get<QueueSummary[]>("/api/admin/orders/queue/summary"),
    refetchInterval: 30_000,
  });
  const { data: page, isLoading } = useQuery({
    queryKey: ["admin", "orders", status],
    queryFn: () => api.get<Page<AdminOrder>>(`/api/admin/orders?size=100${status ? `&status=${status}` : ""}`),
    refetchInterval: 30_000,
  });

  const relaunchAll = useMutation({
    mutationFn: (provider?: string) =>
      api.post<RelaunchResult[]>(`/api/admin/orders/relaunch-all${provider ? `?provider=${provider}` : ""}`),
    onSuccess: (r) => {
      const sent = r.filter((x) => x.status === "pending").length;
      sent > 0 ? toast.success(`${sent} commande(s) envoyée(s), ${r.length - sent} toujours en attente.`)
        : toast.error(r.length ? `Aucune envoyée : ${r[0].message}` : "Rien à relancer.");
      refresh();
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Relance impossible."),
  });

  const totalQueued = summary?.reduce((n, s) => n + Number(s.orders), 0) ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-brand-navy">Commandes</h1>
        <p className="text-sm text-brand-gray">
          Quand un fournisseur n'a plus de solde, la commande du client est quand même acceptée et attend ici.
        </p>
      </div>

      {totalQueued > 0 ? (
        <Card>
          <CardContent className="space-y-3 pt-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p className="font-semibold text-brand-navy">{totalQueued} commande(s) en file d'attente</p>
              <Button onClick={() => relaunchAll.mutate(undefined)} disabled={relaunchAll.isPending}>
                {relaunchAll.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
                Tout relancer
              </Button>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {summary!.map((s) => (
                <div key={s.provider} className="flex items-center justify-between rounded-xl bg-brand-offwhite px-4 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-brand-navy">{s.provider}</p>
                    <p className="text-xs text-brand-gray">
                      {s.orders} commande(s) · à recharger ≈ {Math.ceil(Number(s.providerCostXaf)).toLocaleString("fr-FR")} FCFA
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => relaunchAll.mutate(s.provider)} disabled={relaunchAll.isPending}>
                    Relancer
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <p className="flex items-center gap-2 rounded-xl bg-brand-green/10 px-4 py-3 text-sm text-brand-green-dark">
          <Inbox className="h-4 w-4" /> File d'attente vide : toutes les commandes sont parties chez les fournisseurs.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            onClick={() => setStatus(f.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${status === f.value ? "bg-brand-navy text-white" : "bg-brand-offwhite text-brand-gray hover:text-brand-navy"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <Card className="p-0">
        <CardContent className="p-0">
          {isLoading ? (
            <div>{[0, 1, 2, 3].map((i) => <RowSkeleton key={i} />)}</div>
          ) : !page || page.content.length === 0 ? (
            <EmptyState className="m-5 border-0" icon={ListOrdered} title="Aucune commande" description="Rien dans cette vue pour le moment." />
          ) : (
            <div className="divide-y divide-brand-gray-light/60">
              {page.content.map((o) => <OrderRow key={o.id} order={o} onChange={refresh} />)}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function OrderRow({ order: o, onChange }: { order: AdminOrder; onChange: () => void }) {
  const relaunch = useMutation({
    mutationFn: (force: boolean) => api.post<RelaunchResult>(`/api/admin/orders/${o.id}/relaunch?force=${force}`),
    onSuccess: (r) => { r.status === "pending" ? toast.success(r.message) : toast.error(r.message); onChange(); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Relance impossible."),
  });
  const cancel = useMutation({
    mutationFn: () => api.post<RelaunchResult>(`/api/admin/orders/${o.id}/cancel`),
    onSuccess: (r) => { toast.success(r.message); onChange(); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Annulation impossible."),
  });
  const reason = o.queueReason ? REASONS[o.queueReason] : null;
  const margin = o.providerCost != null && o.charge > 0 ? Math.round(((o.charge - o.providerCost) / o.charge) * 100) : null;

  return (
    <div className="space-y-2 px-5 py-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {o.platform && <PlatformIcon platform={o.platform} />}
            <p className="font-medium text-brand-navy">{o.serviceName ?? o.serviceKey}</p>
            <StatusBadge status={o.status} />
          </div>
          <p className="mt-1 text-xs text-brand-gray">
            {o.orderNumber} · {o.username} · {o.quantity.toLocaleString("fr-FR")} unités · {formatDate(o.createdAt)}
          </p>
          <a href={o.link} target="_blank" rel="noreferrer noopener" className="block truncate font-mono text-xs text-brand-blue hover:underline">
            {o.link}
          </a>
        </div>
        <div className="shrink-0 text-right text-sm">
          <p className="font-semibold text-brand-navy">{o.charge.toLocaleString("fr-FR")} FCFA</p>
          <p className="text-xs text-brand-gray">
            {o.provider ?? "—"} #{o.providerServiceId ?? "—"}
            {o.providerOrderId ? ` · cmd ${o.providerOrderId}` : ""}
            {margin != null ? ` · marge ${margin} %` : ""}
          </p>
          {!!o.refundedAmount && <p className="text-xs text-brand-green-dark">Remboursé {o.refundedAmount.toLocaleString("fr-FR")} F</p>}
        </div>
      </div>

      {o.status === "queued" && (
        <div className="flex flex-col gap-2 rounded-xl bg-brand-offwhite p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs">
            <p className="flex items-center gap-1 font-semibold text-brand-navy">
              {o.queueReason === "UNCERTAIN" && <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />}
              <Badge variant={o.queueReason === "UNCERTAIN" ? "red" : "gray"}>{reason?.label ?? o.queueReason}</Badge>
              <span className="text-brand-gray">· {o.sendAttempts ?? 0} tentative(s)</span>
            </p>
            <p className="mt-1 text-brand-gray">{reason?.help}</p>
            {o.lastError && <p className="mt-0.5 text-brand-gray/80">{o.lastError}</p>}
          </div>
          <div className="flex shrink-0 gap-2">
            {o.queueReason === "UNCERTAIN" ? (
              <Button size="sm" variant="outline" disabled={relaunch.isPending}
                onClick={() => { if (confirm("Vous avez vérifié que le fournisseur n'a PAS cette commande ? Elle sera envoyée.")) relaunch.mutate(true); }}>
                Envoyer quand même
              </Button>
            ) : (
              <Button size="sm" onClick={() => relaunch.mutate(false)} disabled={relaunch.isPending}>
                {relaunch.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />} Relancer
              </Button>
            )}
            <Button size="sm" variant="ghost" disabled={cancel.isPending}
              onClick={() => { if (confirm(`Annuler et rembourser ${o.charge} FCFA à ${o.username} ?`)) cancel.mutate(); }}>
              <Undo2 className="h-4 w-4" /> Rembourser
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
