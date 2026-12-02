"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlatformIcon, PLATFORMS, platformLabel } from "@/components/platform-icon";
import { api } from "@/lib/api";
import { CATEGORY_ORDER, categoryLabel } from "@/lib/catalog";
import type { SmmService } from "@/lib/types";
import { formatFCFA } from "@/lib/utils";

/** Live prices from the public catalog: the cheapest offer per network and per kind, never a made-up figure. */
export function PriceList() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["public", "services"],
    queryFn: () => api.get<SmmService[]>("/api/services", { auth: false }),
    staleTime: 10 * 60_000,
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-48" />)}
      </div>
    );
  }
  if (isError || !data || data.length === 0) {
    return (
      <div className="rounded-2xl border border-brand-gray-light/70 bg-white p-8 text-center shadow-card">
        <p className="font-medium text-brand-navy">Le catalogue complet et ses prix sont visibles dès votre inscription.</p>
        <Button asChild className="mt-4">
          <Link href="/register">Créer mon compte gratuit</Link>
        </Button>
      </div>
    );
  }

  const platforms = PLATFORMS.filter((p) => data.some((s) => s.platform === p));
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {platforms.map((p) => {
        const rows = CATEGORY_ORDER.map((c) => {
          const offers = data.filter((s) => s.platform === p && s.category === c);
          return offers.length ? { c, from: Math.min(...offers.map((s) => s.sellingPrice)) } : null;
        }).filter((r): r is { c: (typeof CATEGORY_ORDER)[number]; from: number } => r !== null);
        return (
          <div key={p} className="flex flex-col rounded-2xl border border-brand-gray-light/70 bg-white p-5 shadow-card">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-offwhite">
                <PlatformIcon platform={p} className="h-5 w-5" />
              </span>
              <p className="font-semibold text-brand-navy">{platformLabel(p)}</p>
            </div>
            <dl className="flex-1 divide-y divide-brand-gray-light/60 text-sm">
              {rows.map((r) => (
                <div key={r.c} className="flex items-baseline justify-between gap-3 py-2">
                  <dt className="text-brand-gray">{categoryLabel(r.c, p)}</dt>
                  <dd className="text-right">
                    <span className="text-xs text-brand-gray">dès </span>
                    <span className="font-semibold tabular-nums text-brand-navy">{formatFCFA(r.from)}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <Link href={`/register?next=${encodeURIComponent(`/services?platform=${p}`)}`} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-blue hover:underline">
              Commander <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        );
      })}
    </div>
  );
}
