"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PaymentLogo } from "@/components/payment-logo";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import type { DepositView } from "@/lib/types";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

/** After the SmartPay page: the API re-checks the payment with SmartPay at each poll; the wallet is credited server-side. */
function ReturnContent() {
  const ref = useSearchParams().get("ref");
  const qc = useQueryClient();
  const updateBalance = useAuthStore((s) => s.updateBalance);
  const { data: d, isError } = useQuery({
    queryKey: ["deposit", ref],
    queryFn: () => api.get<DepositView>(`/api/payments/deposits/${ref}`),
    enabled: !!ref,
    refetchInterval: (q) => (q.state.data?.status === "pending" ? 3000 : false),
  });

  useEffect(() => {
    if (d?.status !== "completed") return;
    api.get<{ balance: string | number }>("/api/users/me").then((me) => updateBalance(Number(me.balance))).catch(() => undefined);
    qc.invalidateQueries({ queryKey: ["transactions"] });
  }, [d?.status, qc, updateBalance]);

  if (!ref || isError) {
    return <Message icon={<XCircle className="h-12 w-12 text-red-500" />} title="Recharge introuvable" text="Revenez au portefeuille pour voir vos recharges." />;
  }
  if (!d || d.status === "pending") {
    return (
      <Message icon={<Loader2 className="h-12 w-12 animate-spin text-brand-blue" />} title="Paiement en cours de confirmation"
        text="Si vous avez validé le paiement sur votre téléphone, votre solde sera crédité dans quelques instants. Vous pouvez quitter cette page : la recharge sera créditée automatiquement."
        extra={d?.checkoutUrl ? <a href={d.checkoutUrl} className="text-sm font-medium text-brand-blue hover:underline">Revenir à la page de paiement</a> : null} deposit={d} />
    );
  }
  if (d.status === "completed") {
    return <Message icon={<CheckCircle2 className="h-12 w-12 text-brand-green-dark" />} title="Recharge réussie"
      text={`${d.amount.toLocaleString("fr-FR")} FCFA ont été ajoutés à votre solde.`} deposit={d} />;
  }
  return <Message icon={<XCircle className="h-12 w-12 text-red-500" />} title="Recharge non aboutie"
    text={`${d.failureReason ?? "Le paiement n'a pas été effectué."} Aucun montant n'a été débité de votre solde.`} deposit={d} />;
}

function Message({ icon, title, text, extra, deposit }: { icon: React.ReactNode; title: string; text: string; extra?: React.ReactNode; deposit?: DepositView }) {
  return (
    <Card className="mx-auto max-w-lg">
      <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
        {icon}
        <h1 className="text-xl font-semibold text-brand-navy">{title}</h1>
        <p className="text-sm text-brand-gray">{text}</p>
        {deposit && (
          <div className="flex w-full items-center gap-3 rounded-xl bg-brand-offwhite p-3 text-left">
            <PaymentLogo code={deposit.method} className="h-9 w-9" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-brand-navy">{deposit.amount.toLocaleString("fr-FR")} FCFA · {deposit.methodLabel}</p>
              <p className="truncate font-mono text-xs text-brand-gray">{deposit.reference}</p>
            </div>
          </div>
        )}
        {extra}
        <div className="grid w-full grid-cols-2 gap-2">
          <Button asChild variant="outline"><Link href="/wallet">Portefeuille</Link></Button>
          <Button asChild><Link href="/services">Commander</Link></Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function WalletReturnPage() {
  return (
    <Suspense fallback={null}>
      <ReturnContent />
    </Suspense>
  );
}
