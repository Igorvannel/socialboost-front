"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { RowSkeleton } from "@/components/loading-skeleton";
import { PageHeader } from "@/components/page-header";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Page, Provider, ProviderOffer } from "@/lib/types";
import { Loader2, Plus, RefreshCw, Search, Wallet, KeyRound, Power } from "lucide-react";

const err = (e: unknown, fallback: string) => toast.error(e instanceof ApiError ? e.message : fallback);

export default function AdminProvidersPage() {
  const qc = useQueryClient();
  const { data: providers, isLoading } = useQuery({
    queryKey: ["admin", "providers"],
    queryFn: () => api.get<Provider[]>("/api/admin/providers"),
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "providers"] });
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fournisseurs"
        description="Panneaux SMM qui livrent vos commandes. Les clés API sont chiffrées et ne sont jamais réaffichées."
        action={
          <Button onClick={() => setAdding((v) => !v)} variant={adding ? "outline" : "default"}>
            <Plus className="h-4 w-4" /> Ajouter un fournisseur
          </Button>
        }
      />

      {adding && <ProviderForm onDone={() => { setAdding(false); refresh(); }} />}

      {isLoading ? (
        <Card className="p-0"><CardContent className="p-0">{[0, 1, 2].map((i) => <RowSkeleton key={i} />)}</CardContent></Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {providers?.map((p) => <ProviderCard key={p.code} provider={p} onChange={refresh} />)}
        </div>
      )}

      <OfferSearch providers={providers ?? []} />
    </div>
  );
}

function ProviderCard({ provider: p, onChange }: { provider: Provider; onChange: () => void }) {
  const [editingKey, setEditingKey] = useState(false);
  const [key, setKey] = useState("");

  const test = useMutation({
    mutationFn: () => api.post<Provider>(`/api/admin/providers/${p.code}/test`),
    onSuccess: (r) => { r.lastError ? toast.error(r.lastError) : toast.success(`Solde ${p.name} : ${r.balance} ${r.currency ?? ""}`); onChange(); },
    onError: (e) => err(e, "Test impossible."),
  });
  const sync = useMutation({
    mutationFn: () => api.post<{ offers: number }>(`/api/admin/providers/${p.code}/sync`),
    onSuccess: (r) => { toast.success(`${r.offers} offres synchronisées.`); onChange(); },
    onError: (e) => err(e, "Synchronisation impossible."),
  });
  const update = useMutation({
    mutationFn: (body: Record<string, unknown>) => api.put<Provider>(`/api/admin/providers/${p.code}`, body),
    onSuccess: () => { toast.success("Fournisseur mis à jour."); setEditingKey(false); setKey(""); onChange(); },
    onError: (e) => err(e, "Mise à jour impossible."),
  });

  const lowBalance = p.balance !== null && p.balance < 5;

  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-lg font-semibold text-brand-navy">{p.name}</p>
              <Badge variant={p.enabled ? "green" : "gray"}>{p.enabled ? "Actif" : "Désactivé"}</Badge>
            </div>
            <p className="text-xs text-brand-gray">{p.code} · {p.apiUrl} · priorité {p.priority}</p>
          </div>
          <Button size="sm" variant="ghost" onClick={() => update.mutate({ enabled: !p.enabled })} title={p.enabled ? "Désactiver" : "Activer"} aria-label={p.enabled ? `Désactiver ${p.name}` : `Activer ${p.name}`}>
            <Power className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-3 text-sm">
          <Stat label="Solde" value={p.balance === null ? "—" : `${p.balance.toFixed(2)} ${p.currency ?? "USD"}`} warn={lowBalance} />
          <Stat label="Offres" value={p.offerCount?.toLocaleString("fr-FR") ?? "—"} />
          <Stat label="Clé" value={p.hasKey ? p.keyHint ?? "définie" : "manquante"} warn={!p.hasKey} />
        </div>
        {lowBalance && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Solde bas : les commandes passent quand même et attendent dans la file. Rechargez puis relancez-les depuis « Commandes ».
          </p>
        )}
        {p.lastError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">Dernière erreur : {p.lastError}</p>}
        <p className="text-xs text-brand-gray">
          Solde vérifié {p.lastCheckedAt ? formatDate(p.lastCheckedAt) : "jamais"} · prix synchronisés {p.lastSyncAt ? formatDate(p.lastSyncAt) : "jamais"}
        </p>

        {editingKey ? (
          <div className="flex gap-2">
            <Input aria-label="Nouvelle clé API" type="password" autoComplete="off" placeholder="Nouvelle clé API" value={key} onChange={(e) => setKey(e.target.value)} />
            <Button disabled={!key.trim() || update.isPending} onClick={() => update.mutate({ apiKey: key.trim() })}>Enregistrer</Button>
            <Button variant="outline" onClick={() => { setEditingKey(false); setKey(""); }}>Annuler</Button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => test.mutate()} disabled={test.isPending}>
              {test.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />} Vérifier le solde
            </Button>
            <Button size="sm" variant="outline" onClick={() => sync.mutate()} disabled={sync.isPending}>
              {sync.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Synchroniser les prix
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditingKey(true)}>
              <KeyRound className="h-4 w-4" /> Changer la clé
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Stat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="rounded-xl bg-brand-offwhite px-3 py-2">
      <p className="text-xs text-brand-gray">{label}</p>
      <p className={`font-semibold ${warn ? "text-red-600" : "text-brand-navy"}`}>{value}</p>
    </div>
  );
}

function ProviderForm({ onDone }: { onDone: () => void }) {
  const [form, setForm] = useState({ code: "", name: "", apiUrl: "https://", apiKey: "", priority: 50 });
  const create = useMutation({
    mutationFn: () => api.post<Provider>("/api/admin/providers", { ...form, enabled: true }),
    onSuccess: () => { toast.success("Fournisseur ajouté. Synchronisez ses prix."); onDone(); },
    onError: (e) => err(e, "Ajout impossible."),
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: k === "priority" ? Number(e.target.value) : e.target.value }));
  return (
    <Card>
      <CardContent className="grid gap-3 pt-6 sm:grid-cols-2">
        <Input aria-label="Code" placeholder="Code (ex : morethanpanel)" value={form.code} onChange={set("code")} />
        <Input aria-label="Nom affiché" placeholder="Nom affiché" value={form.name} onChange={set("name")} />
        <Input aria-label="URL de l'API" placeholder="URL API (https://…/api/v2)" value={form.apiUrl} onChange={set("apiUrl")} />
        <Input aria-label="Clé API" type="password" autoComplete="off" placeholder="Clé API" value={form.apiKey} onChange={set("apiKey")} />
        <Input aria-label="Priorité (petit = préféré)" type="number" placeholder="Priorité (petit = préféré)" value={form.priority} onChange={set("priority")} />
        <Button onClick={() => create.mutate()} disabled={create.isPending || !form.code || !form.name || !form.apiKey}>
          {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ajouter"}
        </Button>
      </CardContent>
    </Card>
  );
}

/** Find who sells a product cheapest, across every provider. */
function OfferSearch({ providers }: { providers: Provider[] }) {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [provider, setProvider] = useState("");
  const { data, isFetching } = useQuery({
    queryKey: ["admin", "offers", term, provider],
    queryFn: () => api.get<Page<ProviderOffer>>(
      `/api/admin/providers/offers?q=${encodeURIComponent(term)}&size=30${provider ? `&provider=${provider}` : ""}`),
    enabled: term.length >= 3,
  });
  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <div>
          <p className="text-lg font-semibold text-brand-navy">Comparer les offres</p>
          <p className="text-sm text-brand-gray">
            Ex : « tiktok followers 30 days ». Du moins cher au plus cher, coût converti en FCFA pour 1 000. Copiez le n° pour l'utiliser dans le catalogue.
          </p>
        </div>
        <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); setTerm(q.trim()); }}>
          <Input aria-label="Rechercher une offre" placeholder="Rechercher un produit" value={q} onChange={(e) => setQ(e.target.value)} />
          <select aria-label="Fournisseur" className="h-11 rounded-xl border border-brand-gray-light bg-white px-3 text-sm" value={provider} onChange={(e) => setProvider(e.target.value)}>
            <option value="">Tous les fournisseurs</option>
            {providers.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
          </select>
          <Button type="submit" disabled={q.trim().length < 3}>
            {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Chercher
          </Button>
        </form>
        {data && (
          <div className="overflow-x-auto">
            <p className="mb-2 text-xs text-brand-gray">{data.totalElements} offres</p>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-gray-light/60 text-left text-xs text-brand-gray">
                  <th className="px-3 py-2 font-medium">Fournisseur</th>
                  <th className="px-3 py-2 font-medium">N°</th>
                  <th className="px-3 py-2 font-medium">Offre</th>
                  <th className="px-3 py-2 font-medium text-right">Coût / 1 000</th>
                  <th className="px-3 py-2 font-medium">Min – Max</th>
                  <th className="px-3 py-2 font-medium">Recharge API</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-gray-light/60">
                {data.content.map((o) => (
                  <tr key={`${o.provider}-${o.serviceId}`}>
                    <td className="px-3 py-2 text-brand-gray">{o.provider}</td>
                    <td className="px-3 py-2 font-mono text-brand-navy">{o.serviceId}</td>
                    <td className="px-3 py-2 text-brand-navy">{o.name}</td>
                    <td className="px-3 py-2 text-right font-semibold text-brand-navy">{o.costXaf.toLocaleString("fr-FR")} F</td>
                    <td className="px-3 py-2 text-brand-gray">{o.min.toLocaleString("fr-FR")} – {o.max.toLocaleString("fr-FR")}</td>
                    <td className="px-3 py-2">{o.refillApi ? <Badge variant="green">Oui</Badge> : <Badge variant="gray">Ticket</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
