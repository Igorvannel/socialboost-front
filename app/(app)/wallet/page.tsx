"use client";

import { useState, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PriceTag } from "@/components/price-tag";
import { EmptyState } from "@/components/empty-state";
import { RowSkeleton } from "@/components/loading-skeleton";
import { ErrorState } from "@/components/error-state";
import { api, ApiError } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import type { Transaction } from "@/lib/types";
import {
  Wallet,
  ArrowDownCircle,
  ArrowUpCircle,
  Settings2,
  Receipt,
  Loader2,
  AlertCircle,
  RefreshCw
} from "lucide-react";

// ============================================
// CONSTANTES
// ============================================
const PRESETS = [2000, 5000, 10000, 25000, 50000];

// ✅ CONFIGURATION COMPLÈTE AVEC FALLBACK
const TYPE_CONFIG: Record<Transaction["type"], { label: string; icon: React.ElementType; positive: boolean }> = {
  deposit: { label: "Dépôt", icon: ArrowDownCircle, positive: true },
  order_payment: { label: "Paiement de commande", icon: ArrowUpCircle, positive: false },
  admin_adjustment: { label: "Ajustement admin", icon: Settings2, positive: true },
  withdrawal: { label: "Retrait", icon: ArrowUpCircle, positive: false },
  refund: { label: "Remboursement", icon: ArrowDownCircle, positive: true },
  fee: { label: "Frais", icon: Settings2, positive: false },
};

// ✅ CONFIGURATION PAR DÉFAUT (FALLBACK)
const DEFAULT_CONFIG = {
  label: "Transaction",
  icon: Receipt,
  positive: false
};

// ============================================
// COMPOSANT PRINCIPAL
// ============================================
export default function WalletPage() {
  const { profile, updateBalance } = useAuthStore((s) => s);
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState<number>(5000);
  const [customAmount, setCustomAmount] = useState<string>("");

  // ============================================
  // RÉCUPÉRATION DES TRANSACTIONS
  // ============================================
  const {
    data: transactions = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => api.get<Transaction[]>("/api/transactions/me"),
    enabled: !!profile,
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 2,
  });

  // ============================================
  // MÉMOISATION
  // ============================================
  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [transactions]);

  // ============================================
  // FORMATAGE
  // ============================================
  const currencyFormatter = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XAF",
    maximumFractionDigits: 0,
  });

  // ============================================
  // MUTATION DÉPÔT
  // ============================================
  const deposit = useMutation({
    mutationFn: () => api.post<{ message: string; newBalance: number }>(
        "/api/payment/deposit",
        { amount }
    ),
    onSuccess: (data) => {
      toast.success("Dépôt effectué avec succès.");
      if (data.newBalance !== undefined) {
        updateBalance(data.newBalance);
      } else if (profile) {
        updateBalance(profile.balance + amount);
      }
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setAmount(5000);
      setCustomAmount("");
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Le dépôt a échoué.");
    },
  });

  // ============================================
  // GESTION DU CHARGEMENT
  // ============================================
  if (isLoading) {
    return (
        <div className="space-y-8">
          <div>
            <div className="h-8 w-48 animate-pulse rounded-lg bg-brand-gray-light/50" />
            <div className="mt-1 h-4 w-64 animate-pulse rounded-lg bg-brand-gray-light/30" />
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="h-40 animate-pulse rounded-xl bg-brand-gray-light/30 lg:col-span-1" />
            <div className="h-64 animate-pulse rounded-xl bg-brand-gray-light/30 lg:col-span-2" />
          </div>
          <div className="h-96 animate-pulse rounded-xl bg-brand-gray-light/30" />
        </div>
    );
  }

  // ============================================
  // GESTION DES ERREURS
  // ============================================
  if (error) {
    return (
        <ErrorState
            message={error instanceof Error ? error.message : "Impossible de charger les transactions"}
            onRetry={() => refetch()}
        />
    );
  }

  // ============================================
  // RENDU PRINCIPAL
  // ============================================
  return (
      <div className="space-y-8">
        {/* ==========================================
          HEADER
          ========================================== */}
        <header>
          <h1 className="text-2xl font-semibold text-brand-navy">Portefeuille</h1>
          <p className="text-sm text-brand-gray">
            Gérez votre solde et consultez l'historique de vos transactions.
          </p>
        </header>

        {/* ==========================================
          RÉSUMÉ ET RECHARGE
          ========================================== */}
        <section
            className="grid grid-cols-1 gap-5 lg:grid-cols-3"
            aria-label="Résumé et recharge du portefeuille"
        >
          {/* Carte Solde */}
          <Card className="bg-brand-blue lg:col-span-1">
            <CardContent className="flex flex-col gap-3 p-6">
            <span
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15"
                aria-hidden="true"
            >
              <Wallet className="h-5 w-5 text-white" />
            </span>
              <div>
                <p className="text-xs text-white/70">Solde disponible</p>
                <p className="text-3xl font-semibold text-white">
                  {currencyFormatter.format(profile?.balance ?? 0)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Carte Rechargement */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recharger le solde</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((preset) => (
                    <button
                        key={preset}
                        onClick={() => {
                          setAmount(preset);
                          setCustomAmount("");
                        }}
                        className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                            amount === preset && !customAmount
                                ? "border-brand-blue bg-brand-blue/10 text-brand-blue"
                                : "border-brand-gray-light text-brand-gray hover:text-brand-navy hover:border-brand-gray"
                        }`}
                    >
                      {preset.toLocaleString("fr-FR")} FCFA
                    </button>
                ))}
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor="amount">
                    Montant personnalisé
                    <span className="ml-1 text-xs text-brand-gray">(FCFA)</span>
                  </Label>
                  <Input
                      id="amount"
                      type="number"
                      min={100}
                      step={100}
                      placeholder="1000"
                      value={customAmount || (PRESETS.includes(amount) ? "" : amount)}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomAmount(val);
                        if (val) setAmount(Number(val));
                      }}
                      className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <Button
                    onClick={() => deposit.mutate()}
                    disabled={!amount || amount < 100 || deposit.isPending}
                    className="shrink-0"
                >
                  {deposit.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Recharger
                </Button>
              </div>
              <p className="text-xs text-brand-gray">
                💳 Paiement Mobile Money (Orange Money / MTN MoMo) — traitement sécurisé.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* ==========================================
          HISTORIQUE DES TRANSACTIONS
          ========================================== */}
        <section aria-label="Historique des transactions">
          <Card className="overflow-hidden">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Historique des transactions</CardTitle>
              <span className="text-xs text-brand-gray">
              {sortedTransactions.length} transaction{sortedTransactions.length > 1 ? "s" : ""}
            </span>
            </CardHeader>
            <CardContent className="p-0">
              {sortedTransactions.length > 0 ? (
                  <div className="divide-y divide-brand-gray-light/60">
                    {sortedTransactions.map((tx) => {
                      // ✅ RÉCUPÉRATION SÉCURISÉE DE LA CONFIG
                      const config = TYPE_CONFIG[tx.type] || DEFAULT_CONFIG;
                      const Icon = config.icon;
                      const isPositive = config.positive;

                      return (
                          <article
                              key={tx.id}
                              className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-brand-offwhite/50"
                          >
                      <span
                          className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                              isPositive ? "bg-brand-green/10" : "bg-brand-offwhite"
                          }`}
                          aria-hidden="true"
                      >
                        <Icon className={`h-4 w-4 ${isPositive ? "text-brand-green-dark" : "text-brand-gray"}`} />
                      </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-brand-navy">{config.label}</p>
                              <p className="truncate text-xs text-brand-gray">
                                {tx.description || "Sans description"} · {formatDate(tx.createdAt)}
                              </p>
                            </div>
                            <span className={`text-sm font-semibold ${
                                isPositive ? "text-brand-green-dark" : "text-brand-navy"
                            }`}>
                        {isPositive ? "+" : "-"}
                              <PriceTag amount={Math.abs(tx.amount)} className="inline text-sm" />
                      </span>
                          </article>
                      );
                    })}
                  </div>
              ) : (
                  <EmptyState
                      className="m-5 border-0"
                      icon={Receipt}
                      title="Aucune transaction pour l'instant"
                      description="Votre historique de dépôts et de paiements apparaîtra ici."
                  />
              )}
            </CardContent>
          </Card>
        </section>
      </div>
  );
}