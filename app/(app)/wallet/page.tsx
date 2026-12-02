"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDownLeft, ArrowUpRight, Clock, ExternalLink, Loader2, Receipt, RefreshCw, RotateCcw, Settings2, Wallet } from "lucide-react";
import { TopUpCard } from "@/components/top-up-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { PageHeader } from "@/components/page-header";
import { PaymentLogo } from "@/components/payment-logo";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import type { DepositView, Transaction } from "@/lib/types";
import { cn, formatDate, formatFCFA, formatNumber, formatRelative } from "@/lib/utils";

type Kind = "all" | "deposit" | "order_payment" | "refund";

const TABS: { value: Kind; label: string }[] = [
  { value: "all", label: "Tout" },
  { value: "deposit", label: "Recharges" },
  { value: "order_payment", label: "Commandes" },
  { value: "refund", label: "Remboursements" },
];

const LOOK: Record<string, { label: string; icon: React.ElementType; tone: "in" | "out" | "neutral" }> = {
  deposit: { label: "Recharge", icon: ArrowDownLeft, tone: "in" },
  order_payment: { label: "Commande", icon: ArrowUpRight, tone: "out" },
  refund: { label: "Remboursement", icon: RotateCcw, tone: "in" },
  admin_adjustment: { label: "Ajustement par SocialBoost", icon: Settings2, tone: "neutral" },
};

const DEPOSIT_STATUS: Record<DepositView["status"], { label: string; variant: "green" | "blue" | "red" | "gray" }> = {
  pending: { label: "En attente", variant: "blue" },
  completed: { label: "Créditée", variant: "green" },
  failed: { label: "Non aboutie", variant: "red" },
  expired: { label: "Expirée", variant: "gray" },
};

const PAGE = 15;

/** Signed amount of a movement: orders take money out, admin adjustments carry their own sign. */
function signed(t: Transaction) {
  const a = Math.abs(Number(t.amount) || 0);
  if (t.type === "order_payment") return -a;
  if (t.type === "admin_adjustment") return Number(t.amount) || 0;
  return a;
}

export default function WalletPage() {
  const profile = useAuthStore((s) => s.profile);
  const [kind, setKind] = useState<Kind>("all");
  const [shown, setShown] = useState(PAGE);

  const transactions = useQuery({ queryKey: ["transactions"], queryFn: () => api.get<Transaction[]>("/api/transactions/me") });
  const deposits = useQuery({ queryKey: ["payments", "deposits"], queryFn: () => api.get<DepositView[]>("/api/payments/deposits") });

  const list = useMemo(
    () => (transactions.data ?? []).filter((t) => kind === "all" || t.type === kind),
    [transactions.data, kind]
  );
  const pending = (deposits.data ?? []).filter((d) => d.status === "pending");
  const lastAttempts = (deposits.data ?? []).filter((d) => d.status !== "completed").slice(0, 5);

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader title="Portefeuille" description="Rechargez par Mobile Money et retrouvez chaque mouvement de votre solde." />

      <section className="grid gap-4 lg:grid-cols-3" aria-label="Solde et recharge">
        <Card className="h-fit overflow-hidden border-0 bg-brand-navy text-white">
          <CardContent className="relative space-y-4 p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-blue/40 blur-2xl" aria-hidden />
            <p className="relative flex items-center gap-2 text-sm text-white/70">
              <Wallet className="h-4 w-4" aria-hidden /> Solde disponible
            </p>
            <p className="relative text-3xl font-semibold tabular-nums sm:text-4xl">{profile ? formatFCFA(profile.balance) : "…"}</p>
            <p className="relative text-xs text-white/60">Votre solde sert à payer vos commandes. Il n&apos;expire pas.</p>
            <Button asChild className="relative w-full bg-brand-blue hover:bg-brand-blue-dark">
              <Link href="/services">Commander avec mon solde</Link>
            </Button>
          </CardContent>
        </Card>
        <TopUpCard className="lg:col-span-2" />
      </section>

      {pending.length > 0 && <PendingDeposits deposits={pending} />}

      <section aria-labelledby="history">
        <Card className="overflow-hidden">
          <CardHeader className="gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle id="history">Historique</CardTitle>
            <div className="-mx-1 flex gap-1 overflow-x-auto px-1" role="group" aria-label="Filtrer l'historique">
              {TABS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => { setKind(t.value); setShown(PAGE); }}
                  aria-pressed={kind === t.value}
                  className={cn(
                    "h-8 shrink-0 rounded-full px-3 text-xs font-medium transition-colors",
                    kind === t.value ? "bg-brand-navy text-white" : "bg-brand-offwhite text-brand-gray hover:text-brand-navy"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {transactions.isLoading ? (
              <div className="space-y-3 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : transactions.isError ? (
              <ErrorState compact message="L'historique n'a pas pu être chargé." onRetry={() => transactions.refetch()} />
            ) : list.length === 0 ? (
              <EmptyState
                className="m-5 mt-0 border-0"
                icon={Receipt}
                title={kind === "all" ? "Aucun mouvement pour l'instant" : "Rien dans cette catégorie"}
                description="Vos recharges, paiements de commandes et remboursements apparaîtront ici."
              />
            ) : (
              <>
                <ul className="divide-y divide-brand-gray-light/60">
                  {list.slice(0, shown).map((t) => <TransactionRow key={t.id} t={t} />)}
                </ul>
                {list.length > shown && (
                  <div className="border-t border-brand-gray-light/60 p-4 text-center">
                    <Button variant="outline" onClick={() => setShown((n) => n + PAGE)}>Afficher plus</Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </section>

      {lastAttempts.length > 0 && (
        <section aria-labelledby="attempts">
          <h2 id="attempts" className="mb-2 text-sm font-semibold text-brand-navy">Dernières tentatives de recharge</h2>
          <Card>
            <ul className="divide-y divide-brand-gray-light/60">
              {lastAttempts.map((d) => (
                <li key={d.reference} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <PaymentLogo code={d.method} className="h-9 w-9" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-brand-navy">{formatFCFA(d.amount)} · {d.methodLabel}</p>
                    <p className="truncate text-xs text-brand-gray">{formatDate(d.createdAt)}{d.failureReason ? ` · ${d.failureReason}` : ""}</p>
                  </div>
                  <Badge variant={DEPOSIT_STATUS[d.status].variant}>{DEPOSIT_STATUS[d.status].label}</Badge>
                </li>
              ))}
            </ul>
            <p className="border-t border-brand-gray-light/60 px-5 py-3 text-xs text-brand-gray">
              Une recharge non aboutie n&apos;est jamais débitée de votre solde SocialBoost.
            </p>
          </Card>
        </section>
      )}
    </div>
  );
}

function TransactionRow({ t }: { t: Transaction }) {
  const look = LOOK[t.type] ?? { label: "Mouvement", icon: Receipt, tone: "neutral" as const };
  const amount = signed(t);
  const Icon = look.icon;
  const incoming = amount >= 0;
  return (
    <li className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
      <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", incoming ? "bg-brand-green/10 text-brand-green-dark" : "bg-brand-offwhite text-brand-navy")}>
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-brand-navy">{look.label}</p>
        <p className="truncate text-xs text-brand-gray">
          {t.orderNumber && t.type === "order_payment" ? `N° ${t.orderNumber}` : t.description || "—"} · {formatRelative(t.createdAt)}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className={cn("text-sm font-semibold tabular-nums", incoming ? "text-brand-green-dark" : "text-brand-navy")}>
          {incoming ? "+" : "−"} {formatFCFA(Math.abs(amount))}
        </p>
        {t.balanceAfter != null && <p className="text-[11px] text-brand-gray">Solde : {formatNumber(t.balanceAfter)} F</p>}
      </div>
    </li>
  );
}

/** A payment started but not confirmed yet: go back to it, or ask the API to check with SmartPay now. */
function PendingDeposits({ deposits }: { deposits: DepositView[] }) {
  const qc = useQueryClient();
  const [checking, setChecking] = useState<string | null>(null);

  async function check(ref: string) {
    setChecking(ref);
    try {
      const d = await api.get<DepositView>(`/api/payments/deposits/${ref}`);
      if (d.status === "completed") {
        qc.invalidateQueries({ queryKey: ["profile"] });
        qc.invalidateQueries({ queryKey: ["transactions"] });
      }
      qc.invalidateQueries({ queryKey: ["payments", "deposits"] });
    } finally {
      setChecking(null);
    }
  }

  return (
    <section aria-labelledby="pending" className="space-y-2">
      <h2 id="pending" className="flex items-center gap-2 text-sm font-semibold text-brand-navy">
        <Clock className="h-4 w-4 text-brand-blue" aria-hidden /> Recharge en attente de paiement
      </h2>
      {deposits.map((d) => (
        <Card key={d.reference} className="border-brand-blue/30">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <PaymentLogo code={d.method} className="h-10 w-10" />
              <div>
                <p className="text-sm font-semibold text-brand-navy">{formatFCFA(d.amount)} · {d.methodLabel}</p>
                <p className="text-xs text-brand-gray">Commencée {formatRelative(d.createdAt)}. Si vous avez déjà validé sur votre téléphone, elle sera créditée sous peu.</p>
              </div>
            </div>
            <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex">
              <Button variant="outline" size="sm" onClick={() => check(d.reference)} disabled={checking === d.reference}>
                {checking === d.reference ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Vérifier
              </Button>
              {d.checkoutUrl && (
                <Button size="sm" asChild>
                  <a href={d.checkoutUrl}>
                    <ExternalLink className="h-4 w-4" /> Payer
                  </a>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
