"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/platform-icon";
import { PriceTag } from "@/components/price-tag";
import { EmptyState } from "@/components/empty-state";
import { RowSkeleton } from "@/components/loading-skeleton";
import { api, ApiError } from "@/lib/api";
import type { SmmService } from "@/lib/types";
import { RefreshCw, Loader2, PackageSearch } from "lucide-react";

export default function AdminServicesPage() {
  const queryClient = useQueryClient();
  const { data: services, isLoading } = useQuery({
    queryKey: ["admin", "services"],
    queryFn: () => api.get<SmmService[]>("/api/services"),
  });

  const sync = useMutation({
    mutationFn: () => api.post("/api/admin/services/sync"),
    onSuccess: () => {
      toast.success("Synchronisation lancée avec le fournisseur.");
      queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Échec de la synchronisation."),
  });

  const toggle = useMutation({
    mutationFn: (id: number) => api.put(`/api/admin/services/${id}/toggle`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Action impossible."),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-brand-navy">Services</h1>
          <p className="text-sm text-brand-gray">Gérez le catalogue, les marges et la synchronisation fournisseur.</p>
        </div>
        <Button variant="outline" onClick={() => sync.mutate()} disabled={sync.isPending}>
          {sync.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Synchroniser
        </Button>
      </div>

      <Card className="p-0">
        <CardContent className="p-0">
          {isLoading ? (
            <div>{Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)}</div>
          ) : services && services.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-brand-gray-light/60 text-left text-xs text-brand-gray">
                    <th className="px-5 py-3 font-medium">Service</th>
                    <th className="px-5 py-3 font-medium">Prix de vente</th>
                    <th className="px-5 py-3 font-medium">Min / Max</th>
                    <th className="px-5 py-3 font-medium">Statut</th>
                    <th className="px-5 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-light/60">
                  {services.map((service) => (
                    <ServiceRow key={service.id} service={service} onToggle={() => toggle.mutate(service.id)} />
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              className="m-5 border-0"
              icon={PackageSearch}
              title="Aucun service"
              description="Lancez une synchronisation pour importer le catalogue du fournisseur."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ServiceRow({ service, onToggle }: { service: SmmService; onToggle: () => void }) {
  const queryClient = useQueryClient();
  const [markup, setMarkup] = useState<number | null>(null);

  const updateMarkup = useMutation({
    mutationFn: (percentage: number) => api.put(`/api/admin/services/${service.id}/markup`, { percentage }),
    onSuccess: () => {
      toast.success("Marge mise à jour.");
      queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Échec de la mise à jour."),
  });

  return (
    <tr>
      <td className="px-5 py-4">
        <div className="flex items-center gap-2.5">
          <PlatformIcon platform={service.platform} />
          <span className="font-medium text-brand-navy">{service.name}</span>
        </div>
      </td>
      <td className="px-5 py-4"><PriceTag amount={service.sellingPrice} /></td>
      <td className="px-5 py-4 text-brand-gray">{service.minOrder} – {service.maxOrder}</td>
      <td className="px-5 py-4">
        <Badge variant={service.active ? "green" : "gray"}>{service.active ? "Actif" : "Inactif"}</Badge>
      </td>
      <td className="px-5 py-4">
        <div className="flex items-center justify-end gap-2">
          <Input
            type="number"
            placeholder="Marge %"
            className="h-9 w-24"
            onChange={(e) => setMarkup(Number(e.target.value))}
          />
          <Button
            size="sm"
            variant="outline"
            disabled={markup === null || updateMarkup.isPending}
            onClick={() => markup !== null && updateMarkup.mutate(markup)}
          >
            OK
          </Button>
          <Button size="sm" variant="ghost" onClick={onToggle}>
            {service.active ? "Désactiver" : "Activer"}
          </Button>
        </div>
      </td>
    </tr>
  );
}
