"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PaymentLogo } from "@/components/payment-logo";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatFCFA } from "@/lib/utils";
import type { AdminDeposit, PaymentSettingsView } from "@/lib/types";
import { Copy, Loader2, PlugZap, RefreshCw, Save } from "lucide-react";

const METHODS = [
  { code: "COLLECT_MTN", label: "MTN Mobile Money" },
  { code: "COLLECT_ORANGE", label: "Orange Money" },
  { code: "SMARTPAY", label: "Compte SmartPay" },
];
const STATUS: Record<string, { label: string; variant: "green" | "gray" | "red" | "blue" }> = {
  pending: { label: "En attente", variant: "blue" },
  completed: { label: "Créditée", variant: "green" },
  failed: { label: "Échouée", variant: "red" },
  expired: { label: "Expirée", variant: "gray" },
};
const err = (e: unknown, f: string) => toast.error(e instanceof ApiError ? e.message : f);

export default function AdminPaymentsPage() {
  const qc = useQueryClient();
  const { data: s } = useQuery({ queryKey: ["admin", "payments", "settings"], queryFn: () => api.get<PaymentSettingsView>("/api/admin/payments/settings") });
  const { data: deposits } = useQuery({ queryKey: ["admin", "payments", "deposits"], queryFn: () => api.get<AdminDeposit[]>("/api/admin/payments/deposits"), refetchInterval: 30_000 });
  const [f, setF] = useState({ baseUrl: "", keyId: "", apiSecret: "", webhookSecret: "", returnUrl: "", cancelUrl: "", minAmountXaf: 500, maxAmountXaf: 500000, expiresInMinutes: 30, methods: [] as string[] });
  useEffect(() => {
    if (s) setF((x) => ({ ...x, baseUrl: s.baseUrl ?? "", keyId: s.keyId ?? "", returnUrl: s.returnUrl ?? "", cancelUrl: s.cancelUrl ?? "",
      minAmountXaf: s.minAmountXaf, maxAmountXaf: s.maxAmountXaf, expiresInMinutes: s.expiresInMinutes, methods: s.methods }));
  }, [s]);
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "payments"] });

  const save = useMutation({
    mutationFn: (extra: Record<string, unknown> = {}) => api.put<PaymentSettingsView>("/api/admin/payments/settings", {
      ...f, apiSecret: f.apiSecret || undefined, webhookSecret: f.webhookSecret || undefined, ...extra }),
    onSuccess: () => { toast.success("Paramètres enregistrés."); setF((x) => ({ ...x, apiSecret: "", webhookSecret: "" })); refresh(); },
    onError: (e) => err(e, "Enregistrement impossible."),
  });
  const test = useMutation({
    mutationFn: () => api.post<{ ok: boolean; message: string; paymentMethods?: string[] }>("/api/admin/payments/test"),
    onSuccess: (r) => (r.ok ? toast.success(`${r.message} · moyens : ${r.paymentMethods?.join(", ")}`) : toast.error(r.message)),
    onError: (e) => err(e, "Test impossible."),
  });
  const check = useMutation({
    mutationFn: (ref: string) => api.post<AdminDeposit>(`/api/admin/payments/deposits/${ref}/check`),
    onSuccess: (d) => { toast.success(`${d.reference} : ${STATUS[d.status]?.label ?? d.status}`); refresh(); },
    onError: (e) => err(e, "Vérification impossible."),
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF((x) => ({ ...x, [k]: ["minAmountXaf", "maxAmountXaf", "expiresInMinutes"].includes(k) ? Number(e.target.value) : e.target.value }));
  const toggleMethod = (c: string) => setF((x) => ({ ...x, methods: x.methods.includes(c) ? x.methods.filter((m) => m !== c) : [...x.methods, c] }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">Paiements</h1>
          <p className="mt-1 text-sm text-brand-gray">Recharge du solde des clients par SmartPay Checkout (MTN MoMo, Orange Money, compte SmartPay).</p>
        </div>
        {s && (
          <div className="flex items-center gap-2">
            <Badge variant={s.mode === "LIVE" ? "green" : "blue"}>{s.mode === "LIVE" ? "Production" : "Test"}</Badge>
            <Badge variant={s.enabled ? "green" : "gray"}>{s.enabled ? "Activé" : "Désactivé"}</Badge>
          </div>
        )}
      </div>

      {s && (
        <Card>
          <CardContent className="space-y-5 pt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="URL de l'API SmartPay" help="Test : https://proxy-africx-test.afric.group/checkout · Production : https://proxy-afin.afric.group/checkout">
                <Input value={f.baseUrl} onChange={set("baseUrl")} />
              </Field>
              <Field label="Identifiant de clé (pk_…)"><Input value={f.keyId} onChange={set("keyId")} placeholder="pk_test_…" /></Field>
              <Field label={`Secret API (sk_…) ${s.hasApiSecret ? "· enregistré" : "· manquant"}`} help="Laissez vide pour garder le secret actuel. Jamais réaffiché.">
                <Input type="password" autoComplete="off" value={f.apiSecret} onChange={set("apiSecret")} placeholder={s.hasApiSecret ? "••••••••" : "sk_test_…"} />
              </Field>
              <Field label={`Secret webhook (whsec_…) ${s.hasWebhookSecret ? "· enregistré" : "· manquant"}`} help="Laissez vide pour garder le secret actuel.">
                <Input type="password" autoComplete="off" value={f.webhookSecret} onChange={set("webhookSecret")} placeholder={s.hasWebhookSecret ? "••••••••" : "whsec_…"} />
              </Field>
              <Field label="URL de retour" help="Domaine à déclarer chez SmartPay."><Input value={f.returnUrl} onChange={set("returnUrl")} /></Field>
              <Field label="URL d'annulation (optionnel)" help="Vide = URL de retour."><Input value={f.cancelUrl} onChange={set("cancelUrl")} /></Field>
              <Field label="Montant minimum (FCFA)"><Input type="number" value={f.minAmountXaf} onChange={set("minAmountXaf")} /></Field>
              <Field label="Montant maximum (FCFA)"><Input type="number" value={f.maxAmountXaf} onChange={set("maxAmountXaf")} /></Field>
            </div>
            <div>
              <p className="text-sm font-medium text-brand-navy">Moyens proposés aux clients</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {METHODS.map((m) => (
                  <button key={m.code} type="button" onClick={() => toggleMethod(m.code)} aria-pressed={f.methods.includes(m.code)}
                    className={`flex items-center gap-2 rounded-xl border-2 py-1.5 pl-1.5 pr-3 text-sm font-medium ${f.methods.includes(m.code) ? "border-brand-blue text-brand-navy" : "border-brand-gray-light text-brand-gray"}`}>
                    <PaymentLogo code={m.code} className="h-8 w-8" /> {m.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-brand-offwhite p-4 text-sm">
              <p className="font-medium text-brand-navy">URL du webhook à déclarer chez SmartPay</p>
              <div className="mt-1 flex items-center gap-2">
                <code className="break-all text-xs text-brand-gray">{s.webhookUrl}</code>
                <Button size="icon" variant="ghost" onClick={() => { navigator.clipboard.writeText(s.webhookUrl); toast.success("Copiée."); }} aria-label="Copier l'URL du webhook">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => save.mutate({})} disabled={save.isPending}>
                {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Enregistrer
              </Button>
              <Button variant="outline" onClick={() => test.mutate()} disabled={test.isPending}>
                {test.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlugZap className="h-4 w-4" />} Tester la connexion
              </Button>
              <Button variant={s.enabled ? "destructive" : "secondary"} onClick={() => save.mutate({ enabled: !s.enabled })} disabled={save.isPending}>
                {s.enabled ? "Désactiver la recharge" : "Activer la recharge"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="p-0">
        <CardContent className="p-0">
          <p className="px-5 pt-5 font-semibold text-brand-navy">Dernières recharges</p>
          <div className="mt-3 divide-y divide-brand-gray-light/60">
            {deposits && deposits.length === 0 && <p className="px-5 pb-5 text-sm text-brand-gray">Aucune recharge pour le moment.</p>}
            {(deposits ?? []).map((d) => (
              <div key={d.reference} className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <PaymentLogo code={d.method} className="h-9 w-9" />
                  <div>
                    <p className="text-sm font-semibold text-brand-navy">{formatFCFA(d.amount)} · {d.username}</p>
                    <p className="font-mono text-xs text-brand-gray">{d.reference} · {formatDate(d.createdAt)}{d.failureReason ? ` · ${d.failureReason}` : ""}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={STATUS[d.status]?.variant ?? "gray"}>{STATUS[d.status]?.label ?? d.status}</Badge>
                  {d.status === "pending" && (
                    <Button size="sm" variant="ghost" onClick={() => check.mutate(d.reference)} disabled={check.isPending}>
                      <RefreshCw className="h-4 w-4" /> Vérifier
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, help, children }: { label: string; help?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-brand-navy">
      {label}
      {children}
      {help && <span className="text-xs font-normal text-brand-gray">{help}</span>}
    </label>
  );
}
