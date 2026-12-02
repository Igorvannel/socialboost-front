"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon, platformLabel } from "@/components/platform-icon";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { CATEGORY_ORDER, QUALITY_LABEL, categoryLabel } from "@/lib/catalog";
import { PLATFORMS } from "@/components/platform-icon";
import { RowSkeleton } from "@/components/loading-skeleton";
import { api, ApiError } from "@/lib/api";
import type { AdminService, MigrationResult, Platform, PricingSettings, Provider, ProviderMigrationLine, SourceOption } from "@/lib/types";
import { PackageSearch, Pencil, Plus, Power, Loader2, AlertTriangle, ArrowRightLeft, Search } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";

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
  const [adding, setAdding] = useState(false);
  const [migrating, setMigrating] = useState(false);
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
      <PageHeader
        title="Catalogue"
        description={`Ce que vous vendez, chez quel fournisseur, et ce que ça vous rapporte aujourd'hui. Marge cible : ${target} %.`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setMigrating((v) => !v)} variant={migrating ? "outline" : "secondary"}>
              <ArrowRightLeft className="h-4 w-4" /> Migrer les sources
            </Button>
            <Button onClick={() => setAdding((v) => !v)} variant={adding ? "outline" : "default"}>
              <Plus className="h-4 w-4" /> Ajouter un service
            </Button>
          </div>
        }
      />

      {migrating && (
        <MigrationTool
          providers={providers ?? []}
          target={target}
          onDone={refresh}
          onClose={() => setMigrating(false)}
        />
      )}

      {adding && <CreateForm providers={providers ?? []} onDone={() => { setAdding(false); refresh(); }} />}

      <div className="flex flex-wrap gap-2">
        {([["all", `Tous (${services?.length ?? 0})`], ["on", `Actifs (${counts.on})`], ["off", `Désactivés (${counts.off})`], ["low", `Marge faible (${counts.low})`]] as const).map(([v, l]) => (
          <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)}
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
          <Button size="icon" variant="ghost" onClick={() => setEditing((v) => !v)} title="Modifier" aria-label={`Modifier ${s.name}`}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => toggle.mutate()} disabled={toggle.isPending} title={s.enabled ? "Désactiver" : "Activer"} aria-label={`${s.enabled ? "Désactiver" : "Activer"} ${s.name}`}>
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
      <SourceFinder
        s={s}
        provider={f.provider}
        onPick={(o, applyPrice) => setF((x) => ({
          ...x,
          provider: o.provider,
          providerServiceId: String(o.providerServiceId),
          ...(applyPrice ? { sellingPrice: String(o.suggestedPrice) } : {}),
        }))}
      />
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

/** Search the equivalent offers at another provider and fill the provider id instead of copying it by hand. */
function SourceFinder({ s, provider, onPick }: {
  s: AdminService;
  provider: string;
  onPick: (o: SourceOption, applyPrice: boolean) => void;
}) {
  const [options, setOptions] = useState<SourceOption[] | null>(null);
  const [applyPrice, setApplyPrice] = useState(false);
  const search = useMutation({
    mutationFn: () => api.get<SourceOption[]>(
      `/api/admin/services/${s.id}/alternatives?provider=${encodeURIComponent(provider)}&limit=12`),
    onSuccess: (r) => {
      setOptions(r);
      if (r.length === 0) toast.info("Aucune offre équivalente trouvée. Essayez « Fournisseurs › Comparer les offres ».");
    },
    onError: (e) => err(e, "Recherche impossible."),
  });

  return (
    <div className="space-y-2 rounded-xl border border-brand-gray-light/60 bg-white p-3 sm:col-span-2 lg:col-span-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" size="sm" variant="outline" onClick={() => search.mutate()} disabled={search.isPending || !provider}>
          {search.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Chercher l&apos;équivalent chez ce fournisseur
        </Button>
        <label className="flex items-center gap-2 text-xs text-brand-gray">
          <input type="checkbox" checked={applyPrice} onChange={(e) => setApplyPrice(e.target.checked)} />
          Ajuster le prix de vente à la marge cible
        </label>
      </div>
      {options && options.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-brand-gray-light/60 text-left text-brand-gray">
                <th className="px-2 py-2 font-medium">Offre</th>
                <th className="px-2 py-2 font-medium">N°</th>
                <th className="px-2 py-2 font-medium text-right">Coût</th>
                <th className="px-2 py-2 font-medium text-right">Marge</th>
                <th className="px-2 py-2 font-medium">Min – Max</th>
                <th className="px-2 py-2 font-medium">Score</th>
                <th className="px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-gray-light/60">
              {options.map((o) => (
                <tr key={`${o.provider}-${o.providerServiceId}`}>
                  <td className="px-2 py-2 text-brand-navy">
                    <span className="font-medium">{o.offerName}</span>
                    <span className="block text-brand-gray">{o.matchReason}</span>
                  </td>
                  <td className="px-2 py-2 font-mono text-brand-navy">{o.providerServiceId}</td>
                  <td className="px-2 py-2 text-right font-semibold text-brand-navy">{o.cost.toLocaleString("fr-FR")} F</td>
                  <td className={`px-2 py-2 text-right font-semibold ${(o.marginPercent ?? -1) < 0 ? "text-red-600" : "text-brand-green-dark"}`}>
                    {o.marginPercent != null ? `${o.marginPercent} %` : "—"}
                  </td>
                  <td className="px-2 py-2 text-brand-gray">
                    {o.minQty?.toLocaleString("fr-FR") ?? "?"} – {o.maxQty?.toLocaleString("fr-FR") ?? "?"}
                  </td>
                  <td className="px-2 py-2"><Badge variant={scoreVariant(o.score)}>{o.score}</Badge></td>
                  <td className="px-2 py-2 text-right">
                    <Button type="button" size="sm" onClick={() => {
                      onPick(o, applyPrice);
                      toast.success(`Offre ${o.provider} #${o.providerServiceId} sélectionnée. Enregistrez pour appliquer.`);
                    }}>Utiliser</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function scoreVariant(score: number): "green" | "blue" | "amber" {
  return score >= 85 ? "green" : score >= 75 ? "blue" : "amber";
}

/** Re-source the whole catalogue to one provider: preview every match, select the safe ones, apply. */
function MigrationTool({ providers, target, onDone, onClose }: {
  providers: Provider[];
  target: number;
  onDone: () => void;
  onClose: () => void;
}) {
  const [to, setTo] = useState(providers.find((p) => p.code === "morethanpanel")?.code ?? providers[0]?.code ?? "");
  const [plan, setPlan] = useState<ProviderMigrationLine[] | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [applyPrice, setApplyPrice] = useState(false);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    if (!to && providers[0]) setTo(providers.find((p) => p.code === "morethanpanel")?.code ?? providers[0].code);
  }, [providers, to]);

  const analyze = useMutation({
    mutationFn: () => api.get<ProviderMigrationLine[]>(`/api/admin/services/migration-plan?to=${encodeURIComponent(to)}`),
    onSuccess: (r) => {
      setPlan(r);
      const auto = new Set(r.filter((l) => !l.alreadyOnTarget && l.targetServiceId != null && l.score >= 70).map((l) => l.serviceId));
      setSelected(auto);
      toast.success(`${auto.size} service(s) pré-sélectionné(s) sur ${r.length}. Vérifiez avant d'appliquer.`);
    },
    onError: (e) => err(e, "Analyse impossible."),
  });

  const apply = useMutation({
    mutationFn: () => api.post<MigrationResult[]>("/api/admin/services/migration-apply", {
      provider: to,
      keepOldAsBackup: true,
      applySuggestedPrice: applyPrice,
      items: (plan ?? []).filter((l) => selected.has(l.serviceId) && l.targetServiceId != null)
        .map((l) => ({ serviceId: l.serviceId, providerServiceId: l.targetServiceId })),
    }),
    onSuccess: (r) => {
      const ok = r.filter((x) => x.ok).length;
      const failed = r.filter((x) => !x.ok);
      setConfirm(false);
      setPlan(null);
      setSelected(new Set());
      onDone();
      toast.success(`${ok} service(s) migré(s) vers ${providerName(providers, to)}.`);
      if (failed.length) toast.error(`${failed.length} échec(s) : ${failed[0].message}`);
    },
    onError: (e) => { setConfirm(false); err(e, "Migration impossible."); },
  });

  const toggle = (id: string) => setSelected((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const selectable = (plan ?? []).filter((l) => !l.alreadyOnTarget && l.targetServiceId != null);
  const select = (on: boolean) => setSelected(on ? new Set(selectable.map((l) => l.serviceId)) : new Set());
  const count = (plan ?? []).filter((l) => selected.has(l.serviceId)).length;
  const selectClass = "h-11 rounded-xl border border-brand-gray-light bg-white px-3 text-sm";

  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 font-semibold text-brand-navy"><ArrowRightLeft className="h-4 w-4" /> Migrer les sources</p>
            <p className="text-sm text-brand-gray">
              Compare chaque service aux offres d&apos;un fournisseur, propose la meilleure correspondance et permet de tout
              basculer en une fois. Marge cible actuelle : {target} %. Rien n&apos;est modifié avant « Appliquer ».
            </p>
          </div>
          <Button variant="ghost" onClick={onClose}>Fermer</Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Fournisseur cible" className={selectClass} value={to} onChange={(e) => { setTo(e.target.value); setPlan(null); setSelected(new Set()); }}>
            {providers.map((p) => <option key={p.code} value={p.code}>{p.name}{p.enabled ? "" : " (désactivé)"}</option>)}
          </select>
          <Button onClick={() => analyze.mutate()} disabled={!to || analyze.isPending}>
            {analyze.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Analyser
          </Button>
          <label className="flex items-center gap-2 text-xs text-brand-gray">
            <input type="checkbox" checked={applyPrice} onChange={(e) => setApplyPrice(e.target.checked)} />
            Ajuster les prix de vente à la marge cible
          </label>
        </div>

        {plan && (
          <>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Badge variant="navy">{plan.length} services</Badge>
              <Badge variant="green">{selectable.length} correspondances</Badge>
              <Badge variant={plan.some((l) => l.matchReason == null) ? "amber" : "gray"}>
                {plan.filter((l) => l.targetServiceId == null).length} sans équivalent
              </Badge>
              <Button size="sm" variant="outline" onClick={() => select(true)}>Tout sélectionner</Button>
              <Button size="sm" variant="ghost" onClick={() => select(false)}>Aucun</Button>
            </div>
            <div className="max-h-[520px] overflow-auto rounded-xl border border-brand-gray-light/60">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-brand-offwhite">
                  <tr className="text-left text-brand-gray">
                    <th className="px-2 py-2" />
                    <th className="px-2 py-2 font-medium">Service</th>
                    <th className="px-2 py-2 font-medium">Source actuelle</th>
                    <th className="px-2 py-2 font-medium">Proposition</th>
                    <th className="px-2 py-2 font-medium text-right">Marge</th>
                    <th className="px-2 py-2 font-medium">Score</th>
                    <th className="px-2 py-2 font-medium">À vérifier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-light/60 bg-white">
                  {plan.map((l) => {
                    const disabled = l.alreadyOnTarget || l.targetServiceId == null;
                    return (
                      <tr key={l.serviceId} className={disabled ? "opacity-60" : ""}>
                        <td className="px-2 py-2">
                          <input type="checkbox" aria-label={`Sélectionner ${l.serviceName}`} disabled={disabled}
                            checked={selected.has(l.serviceId)} onChange={() => toggle(l.serviceId)} />
                        </td>
                        <td className="px-2 py-2">
                          <p className="font-medium text-brand-navy">{l.serviceName}</p>
                          <p className="text-brand-gray">{l.platform} · {l.category} · {l.quality}{l.enabled ? "" : " · désactivé"}</p>
                        </td>
                        <td className="px-2 py-2 text-brand-gray">
                          {l.currentProvider} #{l.currentServiceId ?? "?"}<br />{l.currentCost != null ? `${l.currentCost.toLocaleString("fr-FR")} F` : "coût inconnu"}
                        </td>
                        <td className="px-2 py-2 text-brand-navy">
                          {l.targetServiceId == null ? "—" : (
                            <>
                              <span className="font-medium">{l.targetOfferName}</span>
                              <span className="block text-brand-gray">#{l.targetServiceId} · {l.targetCost?.toLocaleString("fr-FR")} F · {l.matchReason}</span>
                              {l.alreadyOnTarget && <span className="text-brand-gray">déjà sur ce fournisseur</span>}
                            </>
                          )}
                        </td>
                        <td className={`px-2 py-2 text-right font-semibold ${(l.marginPercent ?? -1) < target ? "text-red-600" : "text-brand-green-dark"}`}>
                          {l.marginPercent != null ? `${l.marginPercent} %` : "—"}
                          {l.suggestedPrice != null && <span className="block font-normal text-brand-gray">conseillé {l.suggestedPrice.toLocaleString("fr-FR")} F</span>}
                        </td>
                        <td className="px-2 py-2">{l.targetServiceId == null ? "—" : <Badge variant={scoreVariant(l.score)}>{l.score}</Badge>}</td>
                        <td className="px-2 py-2 text-amber-700">{l.warning ?? "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Button onClick={() => setConfirm(true)} disabled={count === 0 || apply.isPending}>
              <ArrowRightLeft className="h-4 w-4" /> Appliquer à {count} service(s)
            </Button>
          </>
        )}
      </CardContent>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Appliquer la migration ?"
        description={`${count} service(s) vont passer sur ${providerName(providers, to)}. L'ancienne source est conservée en secours${applyPrice ? " et les prix de vente seront ajustés à la marge cible" : ", sans changer les prix de vente"}.`}
        confirmLabel="Migrer"
        pending={apply.isPending}
        onConfirm={() => apply.mutate()}
      />
    </Card>
  );
}

function providerName(providers: Provider[], code: string) {
  return providers.find((p) => p.code === code)?.name ?? code;
}

/** New catalog entry: the provider offer number comes from Fournisseurs › Comparer les offres. */
function CreateForm({ providers, onDone }: { providers: Provider[]; onDone: () => void }) {
  const [f, setF] = useState({
    id: "", name: "", platform: "instagram" as Platform, category: "followers", quality: "standard",
    provider: providers[0]?.code ?? "", providerServiceId: "", sellingPrice: "", guarantee: "no_refill", speed: "Fast",
  });
  const create = useMutation({
    mutationFn: () => api.post("/api/admin/services", {
      id: f.id.trim(), name: f.name.trim(), platform: f.platform, category: f.category, quality: f.quality,
      provider: f.provider, providerServiceId: Number(f.providerServiceId),
      sellingPrice: f.sellingPrice ? Number(f.sellingPrice) : undefined, guarantee: f.guarantee, speed: f.speed, enabled: true,
    }),
    onSuccess: () => { toast.success("Service ajouté au catalogue."); onDone(); },
    onError: (e) => {
      if (e instanceof ApiError && e.fieldErrors && Object.keys(e.fieldErrors).length) toast.error(Object.values(e.fieldErrors)[0]);
      else err(e, "Ajout impossible.");
    },
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const select = "h-11 rounded-xl border border-brand-gray-light bg-white px-3 text-sm text-brand-navy";
  const ready = /^[a-z0-9_]{3,80}$/.test(f.id.trim()) && f.name.trim() && f.provider && Number(f.providerServiceId) > 0;

  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <p className="font-semibold text-brand-navy">Nouveau service</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Identifiant (ex. ig_followers_premium)"><Input value={f.id} onChange={set("id")} placeholder="minuscules, chiffres, _" /></Field>
          <Field label="Nom affiché au client"><Input value={f.name} onChange={set("name")} placeholder="Abonnés Instagram — Premium" /></Field>
          <Field label="Réseau">
            <select className={select} value={f.platform} onChange={set("platform")}>
              {PLATFORMS.map((p) => <option key={p} value={p}>{platformLabel(p)}</option>)}
            </select>
          </Field>
          <Field label="Type">
            <select className={select} value={f.category} onChange={set("category")}>
              {CATEGORY_ORDER.map((c) => <option key={c} value={c}>{categoryLabel(c, f.platform)}</option>)}
            </select>
          </Field>
          <Field label="Qualité">
            <select className={select} value={f.quality} onChange={set("quality")}>
              {["low", "standard", "high"].map((q) => <option key={q} value={q}>{QUALITY_LABEL[q]}</option>)}
            </select>
          </Field>
          <Field label="Fournisseur">
            <select className={select} value={f.provider} onChange={set("provider")}>
              {providers.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
            </select>
          </Field>
          <Field label="N° du service chez le fournisseur"><Input type="number" value={f.providerServiceId} onChange={set("providerServiceId")} /></Field>
          <Field label="Prix de vente / 1 000 (vide = conseillé)"><Input type="number" value={f.sellingPrice} onChange={set("sellingPrice")} /></Field>
          <Field label="Garantie">
            <select className={select} value={f.guarantee} onChange={set("guarantee")}>
              <option value="no_refill">Sans garantie</option>
              <option value="30_days_refill">30 jours</option>
              <option value="60_days_refill">60 jours</option>
              <option value="90_days_refill">90 jours</option>
              <option value="lifetime_refill">À vie</option>
            </select>
          </Field>
          <Field label="Vitesse">
            <select className={select} value={f.speed} onChange={set("speed")}>
              <option value="Fast">Démarrage rapide</option>
              <option value="Gradual">Livraison progressive</option>
            </select>
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => create.mutate()} disabled={!ready || create.isPending}>
            {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Ajouter
          </Button>
          <Button variant="outline" onClick={onDone}>Annuler</Button>
          <p className="text-xs text-brand-gray">Min, max et coût sont repris de l&apos;offre du fournisseur ; ajustables ensuite.</p>
        </div>
      </CardContent>
    </Card>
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
