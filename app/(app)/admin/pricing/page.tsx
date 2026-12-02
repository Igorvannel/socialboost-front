"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageHeader } from "@/components/page-header";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { PriceCheck, PricingSettings } from "@/lib/types";
import { Loader2, PlayCircle, Save, Sparkles } from "lucide-react";

const ACTIONS: Record<PriceCheck["action"], { label: string; variant: "green" | "blue" | "red" | "gray" }> = {
  OK: { label: "OK", variant: "green" },
  SWITCHED: { label: "Source changée", variant: "blue" },
  REENABLED: { label: "Réactivé", variant: "green" },
  DISABLED: { label: "Désactivé", variant: "red" },
  LOW_MARGIN: { label: "Marge faible", variant: "red" },
  STILL_DISABLED: { label: "Toujours désactivé", variant: "gray" },
};

const err = (e: unknown, fallback: string) => toast.error(e instanceof ApiError ? e.message : fallback);

export default function AdminPricingPage() {
  const qc = useQueryClient();
  const { data: settings } = useQuery({
    queryKey: ["admin", "pricing", "settings"],
    queryFn: () => api.get<PricingSettings>("/api/admin/pricing/settings"),
  });
  const { data: report } = useQuery({
    queryKey: ["admin", "pricing", "report"],
    queryFn: () => api.get<PriceCheck[]>("/api/admin/pricing/report"),
  });
  const [form, setForm] = useState<PricingSettings | null>(null);
  const [confirmImport, setConfirmImport] = useState(false);
  useEffect(() => { if (settings) setForm(settings); }, [settings]);
  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin"] });

  const save = useMutation({
    mutationFn: () => api.put<PricingSettings>("/api/admin/pricing/settings", form),
    onSuccess: () => { toast.success("Règles enregistrées. Lancez un contrôle pour les appliquer."); invalidate(); },
    onError: (e) => err(e, "Enregistrement impossible."),
  });
  const run = useMutation({
    mutationFn: () => api.post<{ report: PriceCheck[] }>("/api/admin/pricing/run?sync=true"),
    onSuccess: (r) => {
      const changed = r.report.filter((x) => x.action !== "OK").length;
      toast.success(changed ? `${changed} service(s) ajusté(s).` : "Tous les services sont rentables.");
      invalidate();
    },
    onError: (e) => err(e, "Contrôle impossible."),
  });
  const importCatalog = useMutation({
    mutationFn: () => api.post<{ action: string }[]>("/api/admin/pricing/catalog/import-recommended?disableOthers=true"),
    onSuccess: (r) => {
      setConfirmImport(false);
      const n = (a: string) => r.filter((x) => x.action === a).length;
      toast.success(`Catalogue : ${n("CREATED")} créés, ${n("UPDATED")} mis à jour, ${n("DISABLED")} anciens désactivés, ${n("SKIPPED")} ignorés.`);
      invalidate();
    },
    onError: (e) => { setConfirmImport(false); err(e, "Import impossible."); },
  });

  const num = (k: keyof PricingSettings) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => (f ? { ...f, [k]: Number(e.target.value) } : f));
  const flag = (k: keyof PricingSettings) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => (f ? { ...f, [k]: e.target.checked } : f));
  const issues = (report ?? []).filter((r) => r.action !== "OK");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tarification"
        description={`Chaque nuit à 3 h 30, les prix des fournisseurs sont relus et chaque service contrôlé.${settings?.lastRunAt ? ` Dernier contrôle : ${formatDate(settings.lastRunAt)}.` : ""}`}
        action={
          <Button onClick={() => run.mutate()} disabled={run.isPending}>
            {run.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlayCircle className="h-4 w-4" />}
            Contrôler maintenant
          </Button>
        }
      />

      {form && (
        <Card>
          <CardContent className="space-y-4 pt-6">
            <p className="font-semibold text-brand-navy">Règles</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Taux USD → FCFA" help="Inclure le coût de recharge des fournisseurs.">
                <Input type="number" step="1" value={form.usdXafRate} onChange={num("usdXafRate")} />
              </Field>
              <Field label="Marge cible (%)" help="En dessous : source de secours ou désactivation.">
                <Input type="number" value={form.targetMarginPercent} onChange={num("targetMarginPercent")} />
              </Field>
              <Field label="Marge plancher par commande (%)" help="Contrôlée à chaque commande.">
                <Input type="number" value={form.orderMinMarginPercent} onChange={num("orderMinMarginPercent")} />
              </Field>
              <Field label="Commande minimum (FCFA)" help="Montant le plus petit accepté.">
                <Input type="number" value={form.minOrderXaf} onChange={num("minOrderXaf")} />
              </Field>
            </div>
            <div className="flex flex-col gap-2 text-sm text-brand-navy sm:flex-row sm:gap-6">
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.autoSwitch} onChange={flag("autoSwitch")} /> Basculer automatiquement sur la source de secours</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.autoDisable} onChange={flag("autoDisable")} /> Désactiver les services non rentables</label>
            </div>
            <Button onClick={() => save.mutate()} disabled={save.isPending}>
              {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Enregistrer
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="space-y-3 pt-6">
          <p className="font-semibold text-brand-navy">Dernier contrôle</p>
          {!report || report.length === 0 ? (
            <p className="text-sm text-brand-gray">Aucun contrôle encore. Cliquez sur « Contrôler maintenant ».</p>
          ) : issues.length === 0 ? (
            <p className="text-sm text-brand-green-dark">Les {report.length} services sont rentables.</p>
          ) : (
            <div className="divide-y divide-brand-gray-light/60">
              {issues.map((r) => (
                <div key={r.serviceId} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium text-brand-navy">{r.name}</p>
                    <p className="text-xs text-brand-gray">{r.detail}</p>
                  </div>
                  <Badge variant={ACTIONS[r.action].variant}>{ACTIONS[r.action].label}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 font-semibold text-brand-navy"><Sparkles className="h-4 w-4" /> Catalogue recommandé</p>
            <p className="text-sm text-brand-gray">
              28 services choisis sur les prix réels d'ApiSeller, Secsers et Tarantula, avec une source de secours. Les services qui n'en font pas partie sont désactivés (réactivables).
            </p>
          </div>
          <Button variant="outline" disabled={importCatalog.isPending}
            onClick={() => setConfirmImport(true)}>
            {importCatalog.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Importer"}
          </Button>
        </CardContent>
      </Card>
      <ConfirmDialog
        open={confirmImport}
        onOpenChange={setConfirmImport}
        title="Importer le catalogue recommandé ?"
        description="Les services recommandés sont créés ou mis à jour, et les autres services sont désactivés (vous pourrez les réactiver dans Catalogue)."
        confirmLabel="Importer"
        pending={importCatalog.isPending}
        onConfirm={() => importCatalog.mutate()}
      />
    </div>
  );
}

function Field({ label, help, children }: { label: string; help: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-brand-navy">
      {label}
      {children}
      <span className="text-xs font-normal text-brand-gray">{help}</span>
    </label>
  );
}
