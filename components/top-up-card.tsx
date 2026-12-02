"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertCircle, Check, Loader2, Lock, Smartphone } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { PaymentLogo } from "@/components/payment-logo";
import { api, ApiError } from "@/lib/api";
import { readQueryParam } from "@/lib/auth-redirect";
import type { DepositView, PaymentOptions } from "@/lib/types";
import { cn, formatFCFA, formatNumber } from "@/lib/utils";

const PRESETS = [1000, 2000, 5000, 10000, 25000, 50000];
const HINTS: Record<string, string> = {
  COLLECT_MTN: "Vous validez avec votre code MoMo",
  COLLECT_ORANGE: "Vous validez avec votre code Orange Money",
  SMARTPAY: "Avec votre compte SmartPay",
};

/** Wallet top-up: one method chosen here (the SmartPay page then shows only that one), amount, recap, payment page. */
export function TopUpCard({ className }: { className?: string }) {
  const options = useQuery({
    queryKey: ["payments", "options"],
    queryFn: () => api.get<PaymentOptions>("/api/payments/options"),
    staleTime: 5 * 60_000,
  });
  const [method, setMethod] = useState<string>("");
  const [amount, setAmount] = useState<number>(5000);
  const [touched, setTouched] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  const min = options.data?.minAmountXaf ?? 500;
  const max = options.data?.maxAmountXaf ?? 500000;

  // ?amount= comes from the order page ("il vous manque X") and is lifted to the minimum top-up.
  useEffect(() => {
    const wanted = Number(readQueryParam("amount"));
    if (wanted > 0) setAmount(Math.ceil(wanted));
  }, []);
  useEffect(() => {
    if (options.data) setAmount((a) => Math.min(max, Math.max(min, a)));
  }, [options.data, min, max]);
  useEffect(() => {
    if (options.data?.methods.length && !method) setMethod(options.data.methods[0].code);
  }, [options.data, method]);
  useEffect(() => setReviewing(false), [method, amount]);

  const pay = useMutation({
    mutationFn: () => api.post<DepositView>("/api/payments/deposits", { amount, method }),
    onSuccess: (d) => {
      if (d.checkoutUrl) window.location.href = d.checkoutUrl;
      else toast.error("Le lien de paiement n'a pas pu être créé. Réessayez.");
    },
    onError: (e) => toast.error(e instanceof ApiError && e.status < 500 ? e.message : "Recharge impossible pour le moment. Réessayez dans un instant."),
  });

  const error = !amount ? "Indiquez un montant" : amount < min ? `Minimum ${formatFCFA(min)}` : amount > max ? `Maximum ${formatFCFA(max)}` : null;
  const chosen = options.data?.methods.find((m) => m.code === method);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Recharger mon solde</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 pt-4">
        {options.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-10" />
          </div>
        ) : options.isError || !options.data?.enabled ? (
          <p className="flex gap-2 rounded-xl bg-brand-offwhite p-4 text-sm text-brand-navy">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-gray" aria-hidden />
            La recharge en ligne est momentanément indisponible. Réessayez un peu plus tard.
          </p>
        ) : (
          <>
            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-medium text-brand-navy">Moyen de paiement</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {options.data.methods.map((m) => (
                  <button
                    key={m.code}
                    type="button"
                    onClick={() => setMethod(m.code)}
                    aria-pressed={method === m.code}
                    className={cn(
                      "relative flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue",
                      method === m.code ? "border-brand-blue bg-brand-blue/5" : "border-brand-gray-light hover:border-brand-gray"
                    )}
                  >
                    <PaymentLogo code={m.code} />
                    <span className="min-w-0 pr-4">
                      <span className="block text-sm font-semibold text-brand-navy">{m.label}</span>
                      <span className="block text-xs text-brand-gray">{HINTS[m.code]}</span>
                    </span>
                    {method === m.code && <Check className="absolute right-2 top-2 h-4 w-4 text-brand-blue" aria-hidden />}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <Label htmlFor="topup-amount" className="mb-2 block">Montant</Label>
              <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
                {PRESETS.filter((p) => p >= min && p <= max).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAmount(p)}
                    aria-pressed={amount === p}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-sm font-medium tabular-nums transition-colors",
                      amount === p ? "border-brand-blue bg-brand-blue/10 text-brand-blue" : "border-brand-gray-light text-brand-navy hover:border-brand-blue/50"
                    )}
                  >
                    {formatNumber(p)}
                  </button>
                ))}
              </div>
              <div className="relative mt-3 sm:max-w-xs">
                <Input
                  id="topup-amount"
                  type="number"
                  inputMode="numeric"
                  min={min}
                  max={max}
                  step={100}
                  value={amount || ""}
                  onChange={(e) => setAmount(Math.floor(Number(e.target.value) || 0))}
                  onBlur={() => setTouched(true)}
                  aria-invalid={touched && !!error}
                  aria-describedby="topup-help"
                  className="pr-16 text-base font-semibold tabular-nums"
                />
                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-brand-gray">FCFA</span>
              </div>
              <p id="topup-help" className={cn("mt-1.5 text-xs", touched && error ? "text-red-600" : "text-brand-gray")}>
                {touched && error ? error : `De ${formatFCFA(min)} à ${formatFCFA(max)}, sans frais.`}
              </p>
            </div>

            {reviewing && chosen ? (
              <div className="space-y-3 rounded-xl border-2 border-brand-blue/30 bg-brand-blue/5 p-4">
                <p className="text-sm font-semibold text-brand-navy">Vérifiez votre recharge</p>
                <dl className="space-y-1.5 text-sm">
                  <Row label="Moyen" value={chosen.label} />
                  <Row label="Vous payez" value={formatFCFA(amount)} />
                  <Row label="Frais" value="Aucun" />
                  <Row label="Ajouté à votre solde" value={formatFCFA(amount)} strong />
                </dl>
                <p className="flex items-start gap-1.5 text-xs text-brand-gray">
                  <Lock className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
                  Vous allez sur la page de paiement sécurisée SmartPay. {HINTS[chosen.code]}, puis vous revenez ici automatiquement.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" onClick={() => setReviewing(false)} disabled={pay.isPending}>Modifier</Button>
                  <Button onClick={() => pay.mutate()} disabled={pay.isPending}>
                    {pay.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    Payer {formatNumber(amount)} F
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Button
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    setTouched(true);
                    if (!error && method) setReviewing(true);
                  }}
                >
                  Continuer
                </Button>
                <p className="flex items-center gap-1.5 text-xs text-brand-gray">
                  <Smartphone className="h-3.5 w-3.5" aria-hidden /> Gardez votre téléphone à portée de main pour valider le paiement.
                </p>
              </div>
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
      <dd className={cn("text-right text-brand-navy", strong && "font-semibold")}>{value}</dd>
    </div>
  );
}
