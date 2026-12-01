"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/status-badge";
import { PlatformIcon } from "@/components/platform-icon";
import { PriceTag } from "@/components/price-tag";
import { EmptyState } from "@/components/empty-state";
import { RowSkeleton } from "@/components/loading-skeleton";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { OrderHistoryItem, OrderStatus } from "@/lib/types";
import { Search, ListOrdered } from "lucide-react";

const STATUS_FILTERS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "Toutes" },
  { value: "queued", label: "En préparation" },
  { value: "pending", label: "En attente" },
  { value: "in_progress", label: "En cours" },
  { value: "completed", label: "Terminées" },
  { value: "partial", label: "Partielles" },
  { value: "canceled", label: "Annulées" },
];

export default function OrdersPage() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ["orders", "history"],
    queryFn: () => api.get<OrderHistoryItem[]>("/api/orders/history"),
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");

  const filtered = useMemo(() => {
    return (orders ?? []).filter((o) => {
      const matchesStatus = status === "all" || o.status === status;
      const matchesSearch = o.service.toLowerCase().includes(search.toLowerCase()) || o.link.includes(search);
      return matchesStatus && matchesSearch;
    });
  }, [orders, search, status]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-brand-navy">Vos commandes</h1>
        <p className="text-sm text-brand-gray">Suivez le statut de chaque commande en un coup d'œil.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-gray" />
          <Input
            placeholder="Rechercher un service ou un lien..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatus(f.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                status === f.value ? "bg-brand-navy text-white" : "bg-brand-offwhite text-brand-gray hover:text-brand-navy"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <Card className="p-0">
        <CardContent className="p-0">
          {isLoading ? (
            <div>
              {Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              className="m-5 border-0"
              icon={ListOrdered}
              title="Aucune commande trouvée"
              description="Ajustez vos filtres ou passez votre première commande depuis le catalogue."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-brand-gray-light/60 text-left text-xs text-brand-gray">
                    <th className="px-5 py-3 font-medium">Service</th>
                    <th className="px-5 py-3 font-medium">Quantité</th>
                    <th className="px-5 py-3 font-medium">Coût</th>
                    <th className="px-5 py-3 font-medium">Statut</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-light/60">
                  {filtered.map((order) => (
                    <tr key={order.id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <PlatformIcon platform={order.platform} />
                          <span className="font-medium text-brand-navy">{order.service}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-brand-gray">{order.quantity.toLocaleString("fr-FR")}</td>
                      <td className="px-5 py-4">
                        <PriceTag amount={order.cost} />
                        {order.refundedAmount > 0 && (
                          <p className="mt-0.5 text-xs text-brand-green-dark">
                            Remboursé {order.refundedAmount.toLocaleString("fr-FR")} FCFA
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
                      <td className="px-5 py-4 text-brand-gray">{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
