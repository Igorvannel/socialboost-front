"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon, platformLabel } from "@/components/platform-icon";
import { EmptyState } from "@/components/empty-state";
import { RowSkeleton } from "@/components/loading-skeleton";
import { api, ApiError } from "@/lib/api";
import type { AdminService, Platform, PricingSettings, Provider } from "@/lib/types";
import { PackageSearch, Pencil, Power, Loader2, AlertTriangle } from "lucide-react";

const err = (e: unknown, fallback: string) => toast.error(e instanceof ApiError ? e.message : fallback);

export default function AdminServicesPage() {
  const qc = useQueryClient();
  const { data: services, isLoading } = useQuery({
    queryKey: ["admin", "services"],
    queryFn: () => api.get<AdminService[]>("/api/admin/services"),
  });
  const { data: settings } = useQuery({
    queryKey: ["admin", "pricing", "settings"],
    queryFn: () => api.get<PricingSettings>("/api/admin/pricing/settings"),
  });
  const { data: providers } = useQuery({
    queryKey: ["admin", "providers"],
    queryFn: () => api.get<Provider[]>("/api/admin/providers"),
  });
  const [filter, setFilter] = useState<"all" | "on" | "off" | "low">("all");
  const target = settings?.targetMarginPercent ?? 40;
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "services"] });

  const grouped = useMemo(() => {
    const list = (services ?? []).filter((s) =>
      filter === "on" ? s.enabled : filter === "off" ? !s.enabled : filter === "low" ? (s.marginPercent ?? -1) < target : true);
    const map = new Map<Platform, AdminService[]>();
    list.forEach((s) => map.set(s.platform, [...(map.get(s.platform) ?? []), s]));
    return Array.from(map.entries());
  }, [services, filter, target]);

  const counts = {
    on: services?.filter((s) => s.enabled).length ?? 0,
    off: services?.filter((s) => !s.enabled).length ?? 0,
    low: services?.filter((s) => (s.marginPercent ?? -1) < target).length ?? 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-brand-navy">Catalogue</h1>
        <p className="text-sm text-brand-gray">
          Ce que vous vendez, chez quel fournisseur, et ce que ça vous rapporte aujourd'hui. Marge cible : {target} %.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {([["all", `Tous (${services?.length ?? 0})`], ["on", `Actifs (${counts.on})`], ["off", `Désactivés (${counts.off})`], ["low", `Marge faible (${counts.low})`]] as const).map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${filter === v ? "bg-brand-navy text-white" : "bg-brand-offwhite text-brand-gray hover:text-brand-navy"}`}>
            {l}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Card className="p-0"><CardContent className="p-0">{[0, 1, 2, 3].map((i) => <RowSkeleton key={i} />)}</CardContent></Card>
      ) : grouped.length === 0 ? (
        <EmptyState icon={PackageSearch} title="Aucun service"
          description="Importez le catalogue recommandé depuis l'onglet Tarification." />
      ) : (
        grouped.map(([platform, list]) => (
          <Card key={platform} className="p-0">
            <CardContent className="p-0">
              <div className="flex items-center gap-2 border-b border-brand-gray-light/60 px-5 py-3">
                <PlatformIcon platform={platform} />
                <p className="font-semibold text-brand-navy">{platformLabel(platform)}</p>
              </div>
              <div className="divide-y divide-brand-gray-light/60">
                {list.map((s) => <ServiceRow key={s.id} s={s} target={target} providers={providers ?? []} onChange={refresh} />)}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}

function ServiceRow({ s, target, providers, onChange }: { s: AdminService; target: number; providers: Provider[]; onChange: () => void }) {
  const [editing, setEditing] = useState(false);
  const toggle = useMutation({
    mutationFn: () => api.put(`/api/admin/services/${s.id}/toggle`),
    onSuccess: onChange,
    onError: (e) => err(e, "Action impossible."),
  });
  const low = (s.marginPercent ?? -1) < target;

  return (
    <div className="px-5 py-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-brand-navy">{s.name}</p>
            <Badge variant={s.enabled ? "green" : "gray"}>{s.enabled ? "Actif" : "Désactivé"}</Badge>
          </div>
          <p className="mt-1 text-xs text-brand-gray">
            <span className="font-semibold text-brand-navy">{s.provider} #{s.providerServiceId}</span>
            {" "}« {s.providerOfferName ?? "offre introuvable chez le fournisseur"} »
          </p>
          <p className="text-xs text-brand-gray">
            Secours : {s.backupProvider ? `${s.backupProvider} #${s.backupProviderServiceId} (${s.backupCost ?? "?"} F)` : "aucun"}
            {" · "}{s.minOrder.toLocaleString("fr-FR")} – {s.maxOrder.toLocaleString("fr-FR")}
          </p>
          {s.autoDisabledReason && (
            <p className="mt-1 flex items-start gap-1 text-xs text-amber-700">
              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" /> {s.autoDisabledReason}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-4 text-sm">
          <Figure label="Coût" value={s.cost != null ? `${s.cost.toLocaleString("fr-FR")} F` : "—"} />
          <Figure label="Vente" value={`${s.sellingPrice.toLocaleString("fr-FR")} F`} />
          <Figure label="Marge" value={s.marginPercent != null ? `${s.marginPercent} %` : "—"} tone={low ? "bad" : "good"} />
          <Button size="icon" variant="ghost" onClick={() => setEditing((v) => !v)} title="Modifier"><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => toggle.mutate()} disabled={toggle.isPending} title={s.enabled ? "Désactiver" : "Activer"}>
            <Power className={`h-4 w-4 ${s.enabled ? "text-brand-green-dark" : "text-brand-gray"}`} />
          </Button>
        </div>
      </div>
      {editing && <EditForm s={s} providers={providers} onDone={() => { setEditing(false); onChange(); }} />}
    </div>
  );
}

function Figure({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  return (
    <div className="text-right">
      <p className="text-xs text-brand-gray">{label}</p>
      <p className={`font-semibold ${tone === "bad" ? "text-red-600" : tone === "good" ? "text-brand-green-dark" : "text-brand-navy"}`}>{value}</p>
    </div>
  );
}

function EditForm({ s, providers, onDone }: { s: AdminService; providers: Provider[]; onDone: () => void }) {
  const [f, setF] = useState({
    name: s.name,
    sellingPrice: String(s.sellingPrice),
    provider: s.provider,
    providerServiceId: String(s.providerServiceId),
    backupProvider: s.backupProvider ?? "",
    backupProviderServiceId: s.backupProviderServiceId ? String(s.backupProviderServiceId) : "",
    minOrder: String(s.minOrder),
    maxOrder: String(s.maxOrder),
  });
  const save = useMutation({
    mutationFn: () => api.put(`/api/admin/services/${s.id}`, {
      name: f.name,
      sellingPrice: Number(f.sellingPrice),
      provider: f.provider,
      providerServiceId: Number(f.providerServiceId),
      ...(f.backupProvider && f.backupProviderServiceId
        ? { backupProvider: f.backupProvider, backupProviderServiceId: Number(f.backupProviderServiceId) }
        : { clearBackup: true }),
      minOrder: Number(f.minOrder),
      maxOrder: Number(f.maxOrder),
    }),
    onSuccess: () => { toast.success("Service mis à jour."); onDone(); },
    onError: (e) => err(e, "Mise à jour impossible."),
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const select = "h-11 rounded-xl border border-brand-gray-light bg-white px-3 text-sm";

  return (
    <div className="mt-4 grid gap-3 rounded-xl bg-brand-offwhite p-4 sm:grid-cols-2 lg:grid-cols-4">
      <Field label="Nom affiché"><Input value={f.name} onChange={set("name")} /></Field>
      <Field label={`Prix de vente / 1 000 (conseillé ${s.suggestedPrice ?? "—"})`}><Input type="number" value={f.sellingPrice} onChange={set("sellingPrice")} /></Field>
      <Field label="Min"><Input type="number" value={f.minOrder} onChange={set("minOrder")} /></Field>
      <Field label="Max"><Input type="number" value={f.maxOrder} onChange={set("maxOrder")} /></Field>
      <Field label="Fournisseur principal">
        <select className={select} value={f.provider} onChange={set("provider")}>
          {providers.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
        </select>
      </Field>
      <Field label="N° service principal"><Input type="number" value={f.providerServiceId} onChange={set("providerServiceId")} /></Field>
      <Field label="Fournisseur de secours">
        <select className={select} value={f.backupProvider} onChange={set("backupProvider")}>
          <option value="">Aucun</option>
          {providers.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
        </select>
      </Field>
      <Field label="N° service de secours"><Input type="number" value={f.backupProviderServiceId} onChange={set("backupProviderServiceId")} /></Field>
      <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
        <Button onClick={() => save.mutate()} disabled={save.isPending}>
          {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enregistrer"}
        </Button>
        <Button variant="outline" onClick={onDone}>Annuler</Button>
        <p className="self-center text-xs text-brand-gray">Les n° se trouvent dans Fournisseurs › Comparer les offres.</p>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-brand-gray">
      {label}
      {children}
    </label>
  );
}
