"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ListOrdered, Plus, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { PageHeader } from "@/components/page-header";
import { OrderList } from "@/components/orders/order-list";
import { OrderDetailDialog } from "@/components/orders/order-detail-dialog";
import { api } from "@/lib/api";
import { readQueryParam } from "@/lib/auth-redirect";
import { isOpenStatus } from "@/lib/catalog";
import type { OrderHistoryItem } from "@/lib/types";
import { cn } from "@/lib/utils";

type Filter = "all" | "open" | "completed" | "partial" | "canceled";

const FILTERS: { value: Filter; label: string; match: (o: OrderHistoryItem) => boolean }[] = [
  { value: "all", label: "Toutes", match: () => true },
  { value: "open", label: "En cours", match: (o) => isOpenStatus(o.status) },
  { value: "completed", label: "Terminées", match: (o) => o.status === "completed" },
  { value: "partial", label: "Partielles", match: (o) => o.status === "partial" },
  { value: "canceled", label: "Annulées", match: (o) => o.status === "canceled" },
];

const PAGE = 20;

export default function OrdersPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [openedId, setOpenedId] = useState<number | null>(null);

  const orders = useQuery({
    queryKey: ["orders", "history"],
    queryFn: () => api.get<OrderHistoryItem[]>("/api/orders/history"),
    // Running orders move on their own (the server syncs every 5 minutes): keep the list fresh while it is open.
    refetchInterval: (q) => ((q.state.data ?? []).some((o) => isOpenStatus(o.status)) ? 60_000 : false),
  });

  useEffect(() => {
    const s = readQueryParam("status") as Filter | null;
    if (s && FILTERS.some((f) => f.value === s)) setFilter(s);
    const id = Number(readQueryParam("order"));
    if (id) setOpenedId(id);
  }, []);
  useEffect(() => setShown(PAGE), [filter, search]);

  const all = useMemo(() => orders.data ?? [], [orders.data]);
  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.value, all.filter(f.match).length])) as Record<Filter, number>, [all]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const match = FILTERS.find((f) => f.value === filter)!.match;
    return all.filter((o) => match(o) && (!q || [o.service, o.link, o.orderNumber].some((v) => v?.toLowerCase().includes(q))));
  }, [all, filter, search]);
  const opened = all.find((o) => o.id === openedId) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mes commandes"
        description="Touchez une commande pour voir son avancement, son lien et les remboursements."
        action={
          <>
            <Button variant="outline" onClick={() => orders.refetch()} disabled={orders.isFetching} aria-label="Actualiser la liste">
              <RefreshCw className={cn("h-4 w-4", orders.isFetching && "animate-spin")} />
              <span className="hidden sm:inline">Actualiser</span>
            </Button>
            <Button asChild>
              <Link href="/services">
                <Plus className="h-4 w-4" /> Commander
              </Link>
            </Button>
          </>
        }
      />

      <div className="space-y-3">
        <div className="relative sm:max-w-sm">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-gray" aria-hidden />
          <Input
            type="search"
            placeholder="Service, lien ou n° de commande"
            aria-label="Rechercher une commande"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11"
          />
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filtrer par statut">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={filter === f.value}
              className={cn(
                "flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors",
                filter === f.value ? "border-brand-navy bg-brand-navy text-white" : "border-brand-gray-light bg-white text-brand-gray hover:text-brand-navy"
              )}
            >
              {f.label}
              {orders.isSuccess && (
                <span className={cn("rounded-full px-1.5 text-xs tabular-nums", filter === f.value ? "bg-white/20" : "bg-brand-offwhite")}>
                  {counts[f.value]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {orders.isLoading ? (
            <div className="space-y-3 p-5">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : orders.isError ? (
            <ErrorState message="Vos commandes n'ont pas pu être chargées." onRetry={() => orders.refetch()} />
          ) : all.length === 0 ? (
            <EmptyState
              className="m-5 border-0"
              icon={ListOrdered}
              title="Vous n'avez pas encore de commande"
              description="Dès votre première commande, vous suivrez ici sa livraison en direct."
              action={<Button size="sm" asChild><Link href="/services">Passer ma première commande</Link></Button>}
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              className="m-5 border-0"
              icon={Search}
              title="Aucune commande ne correspond"
              description="Changez de filtre ou effacez votre recherche."
              action={<Button size="sm" variant="outline" onClick={() => { setFilter("all"); setSearch(""); }}>Tout afficher</Button>}
            />
          ) : (
            <>
              <OrderList orders={filtered.slice(0, shown)} onOpen={(o) => setOpenedId(o.id)} />
              {filtered.length > shown && (
                <div className="border-t border-brand-gray-light/60 p-4 text-center">
                  <Button variant="outline" onClick={() => setShown((n) => n + PAGE)}>
                    Afficher plus ({filtered.length - shown} restantes)
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <OrderDetailDialog order={opened} open={!!opened} onOpenChange={(o) => !o && setOpenedId(null)} />
    </div>
  );
}
