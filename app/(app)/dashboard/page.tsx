"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PriceTag } from "@/components/price-tag";
import { StatusBadge } from "@/components/status-badge";
import { PlatformIcon } from "@/components/platform-icon";
import { EmptyState } from "@/components/empty-state";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import type {OrderHistoryItem, UserProfile} from "@/lib/types";
import {
  Wallet,
  Plus,
  ShoppingBag,
  TrendingUp,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from "recharts";

// ============================================
// TYPES
// ============================================
interface ChartDataPoint {
  label: string;
  amount: number;
}

interface DashboardData {
  profile: UserProfile | null;
  orders: OrderHistoryItem[];
  chartData: ChartDataPoint[];
}

// ============================================
// COMPOSANT PRINCIPAL
// ============================================
export default function DashboardPage() {
  const router = useRouter();
  const { profile, isLoading: isProfileLoading } = useAuthStore((s) => s);

  // ============================================
  // REDIRECTION SI NON AUTHENTIFIÉ
  // ============================================
  useEffect(() => {
    if (!isProfileLoading && !profile) {
      router.push("/login");
    }
  }, [profile, isProfileLoading, router]);

  // ============================================
  // RÉCUPÉRATION DES COMMANDES
  // ============================================
  const {
    data: orders = [],
    isLoading: isOrdersLoading,
    error: ordersError,
    refetch: refetchOrders
  } = useQuery({
    queryKey: ["orders", "recent"],
    queryFn: () => api.get<OrderHistoryItem[]>("/api/orders/history"),
    enabled: !!profile,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  // ============================================
  // MÉMOISATION DES DONNÉES
  // ============================================
  const chartData = useMemo(() => buildSpendingSeries(orders), [orders]);

  const totalSpent = useMemo(() => {
    return orders.reduce((sum, order) => sum + order.cost, 0);
  }, [orders]);

  const recentOrders = useMemo(() => {
    return orders.slice(0, 5);
  }, [orders]);

  // ============================================
  // FORMATAGE DES NOMBRES
  // ============================================
  const currencyFormatter = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XAF",
    maximumFractionDigits: 0,
  });

  // ============================================
  // GESTION DU CHARGEMENT
  // ============================================
  if (isProfileLoading) {
    return (
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-200" />
              <div className="mt-1 h-4 w-64 animate-pulse rounded-lg bg-gray-200" />
            </div>
            <div className="h-10 w-40 animate-pulse rounded-lg bg-gray-200" />
          </div>

          {/* Cartes skeleton */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="h-40 animate-pulse rounded-xl bg-gray-200" />
            <div className="h-40 animate-pulse rounded-xl bg-gray-200 lg:col-span-2" />
          </div>

          {/* Tableau skeleton */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="h-6 w-40 animate-pulse rounded-lg bg-gray-200" />
            <div className="mt-6 space-y-4">
              <div className="h-16 animate-pulse rounded-lg bg-gray-200" />
              <div className="h-16 animate-pulse rounded-lg bg-gray-200" />
              <div className="h-16 animate-pulse rounded-lg bg-gray-200" />
              <div className="h-16 animate-pulse rounded-lg bg-gray-200" />
              <div className="h-16 animate-pulse rounded-lg bg-gray-200" />
            </div>
          </div>
        </div>
    );
  }

  // ============================================
  // GESTION DES ERREURS
  // ============================================
  if (ordersError) {
    return (
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
          <AlertCircle className="h-12 w-12 text-red-500" />
          <h3 className="text-lg font-semibold text-brand-navy">
            Erreur de chargement
          </h3>
          <p className="text-sm text-brand-gray">
            {ordersError instanceof Error
                ? ordersError.message
                : "Impossible de charger les données"}
          </p>
          <Button
              variant="outline"
              onClick={() => refetchOrders()}
              className="mt-2"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Réessayer
          </Button>
        </div>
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
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold text-brand-navy">
              Bonjour{profile?.username ? `, ${profile.username}` : ""} 👋
            </h1>
            <p className="text-sm text-brand-gray">
              Voici un aperçu de votre activité SocialBoost.
            </p>
          </div>
          <Button asChild className="shrink-0">
            <Link href="/services">
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle commande
            </Link>
          </Button>
        </header>

        {/* ==========================================
        CARTES RÉSUMÉES
        ========================================== */}
        <section
            className="grid grid-cols-1 gap-5 lg:grid-cols-3"
            aria-label="Résumé du compte"
        >
          {/* Carte Solde */}
          <Card className="bg-brand-blue lg:col-span-1">
            <CardContent className="flex flex-col gap-4 p-6">
              <div className="flex items-center justify-between">
              <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15"
                  aria-hidden="true"
              >
                <Wallet className="h-5 w-5 text-white" />
              </span>
                <Link
                    href="/wallet"
                    className="text-xs font-medium text-white/80 transition-colors hover:text-white"
                >
                  Recharger →
                </Link>
              </div>
              <div>
                <p className="text-xs text-white/70">Solde disponible</p>
                <p className="text-3xl font-semibold text-white">
                  {currencyFormatter.format(profile?.balance ?? 0)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Carte Dépenses récentes */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Dépenses récentes</CardTitle>
              <span className="flex items-center gap-1.5 text-xs font-medium text-brand-green-dark">
              <TrendingUp className="h-3.5 w-3.5" />
                {totalSpent > 0 ? `${currencyFormatter.format(totalSpent)} au total` : "Aucune dépense"}
            </span>
            </CardHeader>
            <CardContent className="h-48 pt-4">
              {isOrdersLoading ? (
                  <div className="h-full animate-pulse rounded-xl bg-brand-offwhite" />
              ) : chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="spend" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#22C55E" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                          dataKey="label"
                          tick={{ fontSize: 11, fill: "#6B7280" }}
                          axisLine={false}
                          tickLine={false}
                      />
                      <Tooltip
                          formatter={(value: number) => [
                            currencyFormatter.format(value),
                            "Dépensé"
                          ]}
                          contentStyle={{
                            borderRadius: 12,
                            borderColor: "#E5E9F0",
                            fontSize: 12
                          }}
                      />
                      <Area
                          type="monotone"
                          dataKey="amount"
                          stroke="#22C55E"
                          strokeWidth={2}
                          fill="url(#spend)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
              ) : (
                  <EmptyState
                      icon={ShoppingBag}
                      title="Aucune dépense pour l'instant"
                      description="Vos commandes apparaîtront ici dès que vous en aurez passé une."
                      className="border-0"
                  />
              )}
            </CardContent>
          </Card>
        </section>

        {/* ==========================================
        COMMANDES RÉCENTES
        ========================================== */}
        <section aria-label="Commandes récentes">
          <Card className="overflow-hidden">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Commandes récentes</CardTitle>
              {orders.length > 0 && (
                  <Link
                      href="/orders"
                      className="text-sm font-medium text-brand-blue transition-colors hover:underline"
                  >
                    Tout voir
                  </Link>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {isOrdersLoading ? (
                  <div className="p-4 space-y-4">
                    <div className="h-16 animate-pulse rounded-lg bg-gray-200" />
                    <div className="h-16 animate-pulse rounded-lg bg-gray-200" />
                    <div className="h-16 animate-pulse rounded-lg bg-gray-200" />
                    <div className="h-16 animate-pulse rounded-lg bg-gray-200" />
                    <div className="h-16 animate-pulse rounded-lg bg-gray-200" />
                  </div>
              ) : orders.length > 0 ? (
                  <div className="divide-y divide-brand-gray-light/60">
                    {recentOrders.map((order) => (
                        <article
                            key={order.id}
                            className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-brand-offwhite/50"
                        >
                          <PlatformIcon
                              platform={order.platform}
                              className="h-4 w-4 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-brand-navy">
                              {order.service}
                            </p>
                            <p className="text-xs text-brand-gray">
                              {formatDate(order.createdAt)} · {order.quantity} unités
                            </p>
                          </div>
                          <StatusBadge status={order.status} />
                          <PriceTag
                              amount={order.cost}
                              className="w-24 text-right text-sm"
                          />
                        </article>
                    ))}
                  </div>
              ) : (
                  <EmptyState
                      className="m-5 border-0"
                      icon={ShoppingBag}
                      title="Aucune commande pour l'instant"
                      description="Lancez votre première commande pour voir apparaître son suivi ici."
                      action={
                        <Button size="sm" asChild>
                          <Link href="/services">Nouvelle commande</Link>
                        </Button>
                      }
                  />
              )}
            </CardContent>
          </Card>
        </section>
      </div>
  );
}

// ============================================
// FONCTIONS UTILITAIRES
// ============================================

/**
 * Construit les données pour le graphique des dépenses
 * @param orders - Liste des commandes
 * @returns Données formatées pour le graphique
 */
function buildSpendingSeries(orders: OrderHistoryItem[]): ChartDataPoint[] {
  if (!orders || orders.length === 0) return [];

  const byDay = new Map<string, number>();

  for (const order of orders) {
    const date = new Date(order.createdAt);
    const label = new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(date);

    byDay.set(label, (byDay.get(label) ?? 0) + order.cost);
  }

  // Trier par date
  const sortedEntries = Array.from(byDay.entries()).sort((a, b) => {
    const dateA = new Date(a[0]);
    const dateB = new Date(b[0]);
    return dateA.getTime() - dateB.getTime();
  });

  return sortedEntries.map(([label, amount]) => ({ label, amount }));
}