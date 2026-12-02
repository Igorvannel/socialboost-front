"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, ListOrdered, Plus, ShoppingBag, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { PageHeader } from "@/components/page-header";
import { PlatformIcon, PLATFORMS, platformLabel } from "@/components/platform-icon";
import { OrderList } from "@/components/orders/order-list";
import { OrderDetailDialog } from "@/components/orders/order-detail-dialog";
import { api } from "@/lib/api";
import { isOpenStatus } from "@/lib/catalog";
import { useAuthStore } from "@/lib/store";
import type { OrderHistoryItem } from "@/lib/types";
import { cn, firstName, formatFCFA, formatNumber } from "@/lib/utils";

export default function DashboardPage() {
  const profile = useAuthStore((s) => s.profile);
  const orders = useQuery({
    queryKey: ["orders", "history"],
    queryFn: () => api.get<OrderHistoryItem[]>("/api/orders/history"),
  });
  const [opened, setOpened] = useState<OrderHistoryItem | null>(null);

  const list = useMemo(() => orders.data ?? [], [orders.data]);
  const stats = useMemo(() => {
    const running = list.filter((o) => isOpenStatus(o.status)).length;
    const done = list.filter((o) => o.status === "completed" || o.status === "partial").length;
    const spent = list.reduce((sum, o) => sum + o.cost - (o.refundedAmount ?? 0), 0);
    return { running, done, spent };
  }, [list]);

  const name = firstName(profile?.fullName, profile?.username ?? "");
  const balance = profile?.balance ?? 0;
  const newcomer = orders.isSuccess && list.length === 0;

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader
        title={name ? `Bonjour ${name}` : "Bonjour"}
        description={newcomer ? "Bienvenue sur SocialBoost. Voici comment passer votre première commande." : "Votre solde et vos commandes en un coup d'œil."}
        action={
          <Button asChild className="hidden sm:inline-flex">
            <Link href="/services">
              <Plus className="h-4 w-4" /> Nouvelle commande
            </Link>
          </Button>
        }
      />

      <section className="grid gap-4 lg:grid-cols-3" aria-label="Résumé du compte">
        <Card className="overflow-hidden border-0 bg-brand-navy text-white">
          <CardContent className="relative flex h-full flex-col gap-5 p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-blue/40 blur-2xl" aria-hidden />
            <div className="relative flex items-center gap-2 text-sm text-white/70">
              <Wallet className="h-4 w-4" aria-hidden /> Solde disponible
            </div>
            <p className="relative text-3xl font-semibold tabular-nums sm:text-4xl">{profile ? formatFCFA(balance) : "…"}</p>
            <div className="relative mt-auto grid grid-cols-2 gap-2">
              <Button asChild variant="secondary" className="bg-white text-brand-navy hover:bg-brand-offwhite">
                <Link href="/wallet">
                  <Plus className="h-4 w-4" /> Recharger
                </Link>
              </Button>
              <Button asChild className="bg-brand-blue hover:bg-brand-blue-dark">
                <Link href="/services">
                  Commander <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-3 lg:gap-4">
          <Stat label="En cours" value={orders.isLoading ? null : formatNumber(stats.running)} tone="blue" href="/orders?status=open" hint="Suivre la livraison" />
          <Stat label="Terminées" value={orders.isLoading ? null : formatNumber(stats.done)} tone="green" href="/orders?status=completed" hint="Commandes livrées" />
          <Stat label="Dépensé" unit="FCFA" value={orders.isLoading ? null : formatNumber(stats.spent)} href="/wallet" hint="Voir l'historique" className="col-span-2 lg:col-span-1" />
        </div>
      </section>

      {newcomer && <GettingStarted balance={balance} />}

      <section aria-labelledby="quick-order">
        <div className="mb-3 flex items-end justify-between">
          <h2 id="quick-order" className="text-base font-semibold text-brand-navy">Commander pour…</h2>
          <Link href="/services" className="text-sm font-medium text-brand-blue hover:underline">Tous les services</Link>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
          {PLATFORMS.map((p) => (
            <Link
              key={p}
              href={`/services?platform=${p}`}
              className="flex flex-col items-center gap-2 rounded-2xl border border-brand-gray-light/70 bg-white px-2 py-4 text-center shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-blue/40 hover:shadow-card-hover"
            >
              <PlatformIcon platform={p} className="h-6 w-6" />
              <span className="text-xs font-medium text-brand-navy">{platformLabel(p)}</span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="recent-orders">
        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between pb-3">
            <CardTitle id="recent-orders">Dernières commandes</CardTitle>
            {list.length > 0 && (
              <Link href="/orders" className="text-sm font-medium text-brand-blue hover:underline">
                Tout voir
              </Link>
            )}
          </CardHeader>
          <CardContent className="p-0">
            {orders.isLoading ? (
              <div className="space-y-3 p-5">
                {[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}
              </div>
            ) : orders.isError ? (
              <ErrorState compact message="Vos commandes n'ont pas pu être chargées." onRetry={() => orders.refetch()} />
            ) : list.length === 0 ? (
              <EmptyState
                className="m-5 mt-0 border-0"
                icon={ShoppingBag}
                title="Aucune commande pour l'instant"
                description="Vos commandes et leur avancement s'afficheront ici."
                action={
                  <Button size="sm" asChild>
                    <Link href="/services">Passer ma première commande</Link>
                  </Button>
                }
              />
            ) : (
              <OrderList orders={list.slice(0, 5)} onOpen={setOpened} />
            )}
          </CardContent>
        </Card>
      </section>

      <OrderDetailDialog order={opened} open={!!opened} onOpenChange={(o) => !o && setOpened(null)} />
    </div>
  );
}

function Stat({ label, value, tone, href, unit, hint, className }: { label: string; value: string | null; tone?: "blue" | "green"; href: string; unit?: string; hint: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("group flex min-w-0 flex-col justify-between gap-3", className, " rounded-2xl border border-brand-gray-light/70 bg-white p-4 shadow-card transition-colors hover:border-brand-blue/40 sm:p-5")}
    >
      <span className="flex items-center gap-1.5 text-xs font-medium text-brand-gray sm:text-sm">
        {tone && <span className={cn("h-2 w-2 rounded-full", tone === "blue" ? "bg-brand-blue" : "bg-brand-green")} aria-hidden />}
        {label}
      </span>
      <span>
        {value === null ? (
          <Skeleton className="h-7 w-16" />
        ) : (
          <span className="block truncate text-xl font-semibold tabular-nums text-brand-navy sm:text-3xl">
            {value}
            {unit && <span className="ml-1 text-xs font-medium text-brand-gray sm:text-sm">{unit}</span>}
          </span>
        )}
        <span className="mt-1 hidden text-xs text-brand-gray group-hover:text-brand-blue lg:block">{hint} →</span>
      </span>
    </Link>
  );
}

function GettingStarted({ balance }: { balance: number }) {
  const funded = balance > 0;
  const steps = [
    { done: true, title: "Créer votre compte", text: "C'est fait, bienvenue !" },
    {
      done: funded,
      title: "Recharger votre solde",
      text: "Par Mobile Money (MTN ou Orange), sans frais.",
      href: "/wallet",
      cta: "Recharger",
    },
    {
      done: false,
      title: "Passer votre première commande",
      text: "Choisissez un service, collez votre lien, c'est parti.",
      href: "/services",
      cta: "Commander",
    },
  ];
  const current = steps.findIndex((s) => !s.done);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pour bien démarrer</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3 sm:p-4",
                i === current ? "border-brand-blue/40 bg-brand-blue/5" : "border-brand-gray-light/70"
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                  s.done ? "bg-brand-green text-white" : i === current ? "bg-brand-blue text-white" : "bg-brand-offwhite text-brand-gray"
                )}
                aria-hidden
              >
                {s.done ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block text-sm font-medium", s.done ? "text-brand-gray line-through" : "text-brand-navy")}>
                  {s.title}
                  <span className="sr-only">{s.done ? " (fait)" : ""}</span>
                </span>
                <span className="block text-xs text-brand-gray">{s.text}</span>
              </span>
              {!s.done && s.href && (
                <Button size="sm" variant={i === current ? "default" : "outline"} asChild className="shrink-0">
                  <Link href={s.href}>{s.cta}</Link>
                </Button>
              )}
            </li>
          ))}
        </ol>
        <p className="mt-4 flex items-center gap-2 text-xs text-brand-gray">
          <ListOrdered className="h-3.5 w-3.5" aria-hidden /> Vous suivez ensuite chaque commande en direct depuis « Commandes ».
        </p>
      </CardContent>
    </Card>
  );
}
