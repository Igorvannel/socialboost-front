"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/error-state";
import { PageHeader } from "@/components/page-header";
import { api } from "@/lib/api";
import type { AdminStats } from "@/lib/types";
import { cn, formatFCFA, formatNumber } from "@/lib/utils";

const PERIODS = [7, 30, 90] as const;

const DEFINITIONS = [
  ["Recharges", "Recharges SmartPay confirmées et créditées pendant la période."],
  ["Ventes", "Commandes passées pendant la période et parties chez un fournisseur (en attente, en cours, terminées, partielles). Les commandes encore en file d'attente et les commandes annulées n'en font pas partie."],
  ["Coût fournisseurs", "Ce que ces commandes coûtent chez les fournisseurs, estimé au moment de l'envoi (taux USD → FCFA du moment)."],
  ["Remboursements", "Part remboursée aux clients sur ces commandes (livraisons partielles)."],
  ["Marge brute", "Ventes − coût fournisseurs − remboursements."],
];

export default function AdminOverviewPage() {
  const [days, setDays] = useState<(typeof PERIODS)[number]>(30);
  const stats = useQuery({
    queryKey: ["admin", "stats", days],
    queryFn: () => api.get<AdminStats>(`/api/admin/stats?days=${days}`),
  });
  const s = stats.data;
  const marginRate = s && s.sales > 0 ? Math.round((s.grossMargin / s.sales) * 100) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vue d'ensemble"
        description="Recharges, ventes et marge de SocialBoost sur la période choisie (aujourd'hui inclus)."
        action={
          <div className="flex rounded-xl bg-brand-offwhite p-1" role="group" aria-label="Période">
            {PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setDays(p)}
                aria-pressed={days === p}
                className={cn("h-9 rounded-lg px-4 text-sm font-medium transition-colors", days === p ? "bg-white text-brand-navy shadow-card" : "text-brand-gray hover:text-brand-navy")}
              >
                {p} jours
              </button>
            ))}
          </div>
        }
      />

      {stats.isError ? (
        <Card><ErrorState message="Les chiffres n'ont pas pu être chargés." onRetry={() => stats.refetch()} /></Card>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4" aria-label="Chiffres clés">
            <Kpi label="Recharges" value={s && formatFCFA(s.topUps)} sub={s && `${formatNumber(s.topUpCount)} recharge${s.topUpCount > 1 ? "s" : ""}`} />
            <Kpi label="Ventes" value={s && formatFCFA(s.sales)} sub={s && `${formatNumber(s.orders)} commande${s.orders > 1 ? "s" : ""}`} />
            <Kpi label="Marge brute" value={s && formatFCFA(s.grossMargin)} sub={marginRate != null ? `${marginRate} % des ventes` : "—"} tone={s && s.grossMargin < 0 ? "bad" : "good"} />
            <Kpi label="Coût fournisseurs" value={s && formatFCFA(s.providerCost)} />
            <Kpi label="Remboursements" value={s && formatFCFA(s.refunds)} />
            <Kpi label="Nouveaux clients" value={s && formatNumber(s.newUsers)} />
          </section>
          {s && (s.queuedOrders > 0 || s.canceledOrders > 0) && (
            <p className="text-xs text-brand-gray">
              Hors ventes : {formatNumber(s.queuedOrders)} commande{s.queuedOrders > 1 ? "s" : ""} en file d&apos;attente, {formatNumber(s.canceledOrders)} annulée{s.canceledOrders > 1 ? "s" : ""}.
            </p>
          )}

          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
              <CardTitle>Ventes et marge par jour</CardTitle>
              <div className="flex items-center gap-4 text-xs text-brand-gray">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-blue" aria-hidden />Ventes</span>
                <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded bg-brand-green-dark" aria-hidden />Marge brute</span>
              </div>
            </CardHeader>
            <CardContent className="h-72 pt-4">
              {!s ? (
                <Skeleton className="h-full" />
              ) : s.series.every((d) => d.sales === 0) ? (
                <p className="flex h-full items-center justify-center text-sm text-brand-gray">Aucune vente sur la période.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={s.series} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                    <CartesianGrid vertical={false} className="[&_line]:stroke-brand-gray-light" />
                    <XAxis dataKey="date" tickFormatter={shortDay} tickLine={false} axisLine={false} minTickGap={16}
                      tick={{ fontSize: 11 }} className="[&_text]:fill-brand-gray" />
                    <YAxis tickFormatter={(v: number) => compact(v)} tickLine={false} axisLine={false} width={44}
                      tick={{ fontSize: 11 }} className="[&_text]:fill-brand-gray" />
                    <Tooltip content={<ChartTooltip />} cursor={{ fillOpacity: 0.06 }} />
                    <Bar dataKey="sales" name="Ventes" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} className="[&_.recharts-rectangle]:fill-brand-blue" />
                    <Line dataKey="grossMargin" name="Marge brute" type="monotone" dot={false} strokeWidth={2} isAnimationActive={false} className="[&_.recharts-curve]:stroke-brand-green-dark" />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-navy"><Info className="h-4 w-4 text-brand-blue" aria-hidden />Définitions</p>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                {DEFINITIONS.map(([t, d]) => (
                  <div key={t}>
                    <dt className="font-medium text-brand-navy">{t}</dt>
                    <dd className="text-brand-gray">{d}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function Kpi({ label, value, sub, tone }: { label: string; value?: string | false; sub?: string | false; tone?: "good" | "bad" | false }) {
  return (
    <div className="min-w-0 rounded-2xl border border-brand-gray-light/70 bg-white p-4 shadow-card sm:p-5">
      <p className="text-xs font-medium text-brand-gray sm:text-sm">{label}</p>
      {value ? (
        <p className={cn("mt-2 truncate text-lg font-semibold tabular-nums sm:text-2xl", tone === "bad" ? "text-red-600" : tone === "good" ? "text-brand-green-dark" : "text-brand-navy")}>{value}</p>
      ) : (
        <Skeleton className="mt-2 h-7 w-24" />
      )}
      {sub && <p className="mt-1 truncate text-xs text-brand-gray">{sub}</p>}
    </div>
  );
}

function shortDay(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(iso + "T00:00:00"));
}

function compact(v: number) {
  return new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 }).format(v);
}

type TooltipPayload = { payload: AdminStats["series"][number] }[];

function ChartTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-brand-gray-light bg-white px-3 py-2 text-xs shadow-card-hover">
      <p className="mb-1 font-semibold text-brand-navy">{new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date(d.date + "T00:00:00"))}</p>
      <p className="text-brand-gray">Ventes : <span className="font-medium text-brand-navy">{formatFCFA(d.sales)}</span> ({d.orders} cmd)</p>
      <p className="text-brand-gray">Marge brute : <span className="font-medium text-brand-green-dark">{formatFCFA(d.grossMargin)}</span></p>
      <p className="text-brand-gray">Recharges : <span className="font-medium text-brand-navy">{formatFCFA(d.topUps)}</span></p>
    </div>
  );
}
