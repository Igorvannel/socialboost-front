"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PaymentLogo } from "@/components/payment-logo";
import { api, ApiError } from "@/lib/api";
import type { DepositView, PaymentOptions } from "@/lib/types";
import { Check, Loader2, Lock } from "lucide-react";

const PRESETS = [2000, 5000, 10000, 25000, 50000];
const HINTS: Record<string, string> = {
  COLLECT_MTN: "Validez sur votre téléphone avec votre code MoMo",
  COLLECT_ORANGE: "Validez sur votre téléphone avec votre code Orange Money",
  SMARTPAY: "Connectez-vous à votre compte SmartPay",
};

/** Wallet top-up: one method chosen here (the SmartPay page then shows only that one), amount, recap, payment page. */
export function TopUpCard() {
  const { data: options, isLoading } = useQuery({
    queryKey: ["payments", "options"],
    queryFn: () => api.get<PaymentOptions>("/api/payments/options"),
    staleTime: 5 * 60_000,
  });
  const [method, setMethod] = useState<string>("");
  const [amount, setAmount] = useState<number>(5000);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    if (options?.methods.length && !method) setMethod(options.methods[0].code);
  }, [options, method]);
  useEffect(() => setReviewing(false), [method, amount]);

  const pay = useMutation({
    mutationFn: () => api.post<DepositView>("/api/payments/deposits", { amount, method }),
    onSuccess: (d) => {
      if (d.checkoutUrl) window.location.href = d.checkoutUrl;
      else toast.error("Lien de paiement indisponible, réessayez.");
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Recharge impossible pour le moment."),
  });

  const min = options?.minAmountXaf ?? 500;
  const max = options?.maxAmountXaf ?? 500000;
  const invalid = !amount || amount < min || amount > max;
  const chosen = options?.methods.find((m) => m.code === method);

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Recharger le solde</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 pt-4">
        {isLoading ? (
          <div className="h-32 animate-pulse rounded-xl bg-brand-gray-light/30" />
        ) : !options?.enabled ? (
          <p className="rounded-xl bg-brand-offwhite p-4 text-sm text-brand-gray">
            La recharge en ligne (MTN MoMo, Orange Money, SmartPay) est momentanément indisponible. Réessayez un peu plus tard.
          </p>
        ) : (
          <>
            <div>
              <p className="mb-2 text-sm font-medium text-brand-navy">1. Moyen de paiement</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {options.methods.map((m) => (
                  <button key={m.code} type="button" onClick={() => setMethod(m.code)} aria-pressed={method === m.code}
                    className={`relative flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-colors ${
                      method === m.code ? "border-brand-blue bg-brand-blue/5" : "border-brand-gray-light hover:border-brand-gray"}`}>
                    <PaymentLogo code={m.code} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-brand-navy">{m.label}</span>
                      <span className="block text-xs text-brand-gray">{HINTS[m.code]}</span>
                    </span>
                    {method === m.code && <Check className="absolute right-2 top-2 h-4 w-4 text-brand-blue" aria-hidden />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-brand-navy">2. Montant</p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.filter((p) => p >= min && p <= max).map((p) => (
                  <button key={p} type="button" onClick={() => setAmount(p)}
                    className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                      amount === p ? "border-brand-blue bg-brand-blue/10 text-brand-blue" : "border-brand-gray-light text-brand-gray hover:text-brand-navy"}`}>
                    {p.toLocaleString("fr-FR")} FCFA
                  </button>
                ))}
              </div>
              <Input type="number" inputMode="numeric" min={min} max={max} step={100} className="mt-3 max-w-xs" aria-label="Autre montant en FCFA"
                value={amount || ""} onChange={(e) => setAmount(Number(e.target.value) || 0)} />
              <p className="mt-1 text-xs text-brand-gray">De {min.toLocaleString("fr-FR")} à {max.toLocaleString("fr-FR")} FCFA, sans frais.</p>
            </div>

            {reviewing && chosen ? (
              <div className="space-y-3 rounded-xl border-2 border-brand-blue/30 bg-brand-blue/5 p-4">
                <p className="text-sm font-semibold text-brand-navy">Vérifiez votre recharge</p>
                <dl className="space-y-1.5 text-sm">
                  <Row label="Moyen" value={chosen.label} />
                  <Row label="Vous payez" value={`${amount.toLocaleString("fr-FR")} FCFA`} />
                  <Row label="Frais" value="Aucun" />
                  <Row label="Crédité sur votre solde" value={`${amount.toLocaleString("fr-FR")} FCFA`} strong />
                </dl>
                <p className="flex items-center gap-1.5 text-xs text-brand-gray">
                  <Lock className="h-3.5 w-3.5" aria-hidden /> Vous allez sur la page de paiement sécurisée SmartPay. {HINTS[chosen.code]}.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" onClick={() => setReviewing(false)} disabled={pay.isPending}>Modifier</Button>
                  <Button onClick={() => pay.mutate()} disabled={pay.isPending}>
                    {pay.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : `Payer ${amount.toLocaleString("fr-FR")} FCFA`}
                  </Button>
                </div>
              </div>
            ) : (
              <Button onClick={() => setReviewing(true)} disabled={invalid || !method}>Continuer</Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-brand-gray">{label}</dt>
      <dd className={`text-right text-brand-navy ${strong ? "font-bold" : ""}`}>{value}</dd>
    </div>
  );
}
