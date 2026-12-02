"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { PlatformIcon } from "@/components/platform-icon";
import { EmptyState } from "@/components/empty-state";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageHeader } from "@/components/page-header";
import { RowSkeleton } from "@/components/loading-skeleton";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatFCFA, formatNumber } from "@/lib/utils";
import type { AdminOrder, OrderStatus, Page, QueueSummary, RelaunchResult } from "@/lib/types";
import { ChevronLeft, ChevronRight, Loader2, RotateCcw, Undo2, ListOrdered, ShieldAlert, Inbox } from "lucide-react";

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
  const [pageIndex, setPageIndex] = useState(0);
  useEffect(() => setPageIndex(0), [status]);
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "orders"] });

  const { data: summary } = useQuery({
    queryKey: ["admin", "orders", "summary"],
    queryFn: () => api.get<QueueSummary[]>("/api/admin/orders/queue/summary"),
    refetchInterval: 30_000,
  });
  const { data: page, isLoading } = useQuery({
    queryKey: ["admin", "orders", status, pageIndex],
    queryFn: () => api.get<Page<AdminOrder>>(`/api/admin/orders?size=50&page=${pageIndex}${status ? `&status=${status}` : ""}`),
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
  // Nothing waiting: open on every order rather than on an empty queue (once, so a click on a filter is kept).
  const [defaulted, setDefaulted] = useState(false);
  useEffect(() => {
    if (summary && !defaulted) {
      setDefaulted(true);
      if (totalQueued === 0) setStatus("");
    }
  }, [summary, defaulted, totalQueued]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Commandes"
        description="Toutes les commandes clients. Quand un fournisseur n'a plus de solde, la commande est quand même acceptée et attend dans la file."
      />

      {totalQueued > 0 ? (
        <Card>
          <CardContent className="space-y-3 pt-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p className="font-semibold text-brand-navy">{totalQueued} commande{totalQueued > 1 ? "s" : ""} en file d&apos;attente</p>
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
                      {s.orders} commande{Number(s.orders) > 1 ? "s" : ""} · à recharger ≈ {formatFCFA(Math.ceil(Number(s.providerCostXaf)))}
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

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filtrer par statut">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            aria-pressed={status === f.value}
            onClick={() => setStatus(f.value)}
            className={`h-9 shrink-0 rounded-full px-3.5 text-sm font-medium ${status === f.value ? "bg-brand-navy text-white" : "bg-brand-offwhite text-brand-gray hover:text-brand-navy"}`}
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
            <>
              <div className="divide-y divide-brand-gray-light/60">
                {page.content.map((o) => <OrderRow key={o.id} order={o} onChange={refresh} />)}
              </div>
              {page.totalPages > 1 && (
                <div className="flex items-center justify-between gap-3 border-t border-brand-gray-light/60 px-5 py-3 text-sm text-brand-gray">
                  <span>
                    {formatNumber(page.totalElements)} commandes · page {page.number + 1} / {page.totalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setPageIndex((p) => p - 1)} disabled={page.number === 0} aria-label="Page précédente">
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setPageIndex((p) => p + 1)} disabled={page.number + 1 >= page.totalPages} aria-label="Page suivante">
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function OrderRow({ order: o, onChange }: { order: AdminOrder; onChange: () => void }) {
  const [confirm, setConfirm] = useState<"force" | "refund" | null>(null);
  const relaunch = useMutation({
    mutationFn: (force: boolean) => api.post<RelaunchResult>(`/api/admin/orders/${o.id}/relaunch?force=${force}`),
    onSuccess: (r) => { setConfirm(null); r.status === "pending" ? toast.success(r.message) : toast.error(r.message); onChange(); },
    onError: (e) => { setConfirm(null); toast.error(e instanceof ApiError ? e.message : "Relance impossible."); },
  });
  const cancel = useMutation({
    mutationFn: () => api.post<RelaunchResult>(`/api/admin/orders/${o.id}/cancel`),
    onSuccess: (r) => { setConfirm(null); toast.success(r.message); onChange(); },
    onError: (e) => { setConfirm(null); toast.error(e instanceof ApiError ? e.message : "Annulation impossible."); },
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
            {o.orderNumber} · {o.username} · {formatNumber(o.quantity)} · {formatDate(o.createdAt)}
          </p>
          <a href={o.link} target="_blank" rel="noreferrer noopener" className="block truncate font-mono text-xs text-brand-blue hover:underline">
            {o.link}
          </a>
        </div>
        <div className="shrink-0 text-right text-sm">
          <p className="font-semibold text-brand-navy">{formatFCFA(o.charge)}</p>
          <p className="text-xs text-brand-gray">
            {o.provider ?? "—"} #{o.providerServiceId ?? "—"}
            {o.providerOrderId ? ` · cmd ${o.providerOrderId}` : ""}
            {margin != null ? ` · marge ${margin} %` : ""}
          </p>
          {!!o.refundedAmount && <p className="text-xs text-brand-green-dark">Remboursé {formatFCFA(o.refundedAmount)}</p>}
          {o.refillRequestedAt && (
            <p className="text-xs text-brand-gray">
              Recharge {o.refillStatus === "uncertain" ? "à vérifier" : "demandée"} le {formatDate(o.refillRequestedAt)}
              {o.refillProviderId ? ` · réf. ${o.refillProviderId}` : ""}
              {o.refillCount && o.refillCount > 1 ? ` · ${o.refillCount} demandes` : ""}
            </p>
          )}
          {o.refillError && <p className="max-w-xs text-xs text-red-700">Dernier refus de recharge : {o.refillError}</p>}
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
                onClick={() => setConfirm("force")}>
                Envoyer quand même
              </Button>
            ) : (
              <Button size="sm" onClick={() => relaunch.mutate(false)} disabled={relaunch.isPending}>
                {relaunch.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />} Relancer
              </Button>
            )}
            <Button size="sm" variant="ghost" disabled={cancel.isPending}
              onClick={() => setConfirm("refund")}>
              <Undo2 className="h-4 w-4" /> Rembourser
            </Button>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={confirm === "force"}
        onOpenChange={(v) => !v && setConfirm(null)}
        title="Envoyer quand même ?"
        description={`Vérifiez d'abord sur le site de ${o.provider ?? "ce fournisseur"} qu'il n'a PAS déjà reçu la commande ${o.orderNumber} : sinon elle serait livrée et payée deux fois.`}
        confirmLabel="J'ai vérifié, envoyer"
        pending={relaunch.isPending}
        onConfirm={() => relaunch.mutate(true)}
      />
      <ConfirmDialog
        open={confirm === "refund"}
        onOpenChange={(v) => !v && setConfirm(null)}
        title="Annuler et rembourser ?"
        description={`La commande ${o.orderNumber} est annulée et ${formatFCFA(o.charge - (o.refundedAmount ?? 0))} sont recrédités sur le solde de ${o.username}.`}
        confirmLabel="Annuler et rembourser"
        destructive
        pending={cancel.isPending}
        onConfirm={() => cancel.mutate()}
      />
    </div>
  );
}
