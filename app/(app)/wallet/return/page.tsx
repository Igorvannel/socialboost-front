"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PaymentLogo } from "@/components/payment-logo";
import { api } from "@/lib/api";
import { readQueryParam } from "@/lib/auth-redirect";
import { draftHref, readDraft, type OrderDraft } from "@/lib/order-draft";
import type { DepositView } from "@/lib/types";
import { formatFCFA } from "@/lib/utils";

/** After the SmartPay page: the API re-checks the payment with SmartPay at each poll; the wallet is credited server-side. */
export default function WalletReturnPage() {
  const [ref, setRef] = useState<string | null | undefined>(undefined);
  const [draft, setDraft] = useState<OrderDraft | null>(null);
  const qc = useQueryClient();

  useEffect(() => {
    setRef(readQueryParam("ref"));
    setDraft(readDraft());
  }, []);

  const { data: d, isError } = useQuery({
    queryKey: ["deposit", ref],
    queryFn: () => api.get<DepositView>(`/api/payments/deposits/${ref}`),
    enabled: !!ref,
    refetchInterval: (q) => (q.state.data?.status === "pending" ? 3000 : false),
  });

  useEffect(() => {
    if (d?.status !== "completed") return;
    qc.invalidateQueries({ queryKey: ["profile"] });
    qc.invalidateQueries({ queryKey: ["transactions"] });
    qc.invalidateQueries({ queryKey: ["payments", "deposits"] });
  }, [d?.status, qc]);

  if (ref === undefined) return null;

  if (!ref || isError) {
    return (
      <Message icon={<XCircle className="h-12 w-12 text-red-600" aria-hidden />} title="Recharge introuvable"
        text="Ce lien de retour n'est pas reconnu. Vos recharges sont visibles dans votre portefeuille." />
    );
  }
  if (!d || d.status === "pending") {
    return (
      <Message
        icon={<Loader2 className="h-12 w-12 animate-spin text-brand-blue" aria-hidden />}
        title="Paiement en cours de confirmation"
        text="Si vous avez validé le paiement sur votre téléphone, votre solde sera crédité dans quelques instants. Vous pouvez quitter cette page : la recharge sera créditée automatiquement."
        extra={d?.checkoutUrl ? <a href={d.checkoutUrl} className="text-sm font-medium text-brand-blue hover:underline">Je n&apos;ai pas encore payé : revenir au paiement</a> : null}
        deposit={d}
      />
    );
  }
  if (d.status === "completed") {
    return (
      <Message
        icon={<CheckCircle2 className="h-12 w-12 text-brand-green-dark" aria-hidden />}
        title="Recharge réussie"
        text={`${formatFCFA(d.amount)} ont été ajoutés à votre solde.`}
        deposit={d}
        next={draft ? { href: draftHref(draft), label: "Reprendre ma commande" } : undefined}
      />
    );
  }
  return (
    <Message
      icon={<XCircle className="h-12 w-12 text-red-600" aria-hidden />}
      title="Recharge non aboutie"
      text={`${d.failureReason ?? "Le paiement n'a pas été effectué."} Rien n'a été débité de votre solde SocialBoost. Vous pouvez réessayer.`}
      deposit={d}
      retry
    />
  );
}

function Message({ icon, title, text, extra, deposit, next, retry }: {
  icon: React.ReactNode;
  title: string;
  text: string;
  extra?: React.ReactNode;
  deposit?: DepositView;
  next?: { href: string; label: string };
  retry?: boolean;
}) {
  return (
    <Card className="mx-auto max-w-lg">
      <CardContent className="flex flex-col items-center gap-4 p-6 text-center sm:p-8" role="status" aria-live="polite">
        {icon}
        <h1 className="text-xl font-semibold text-brand-navy">{title}</h1>
        <p className="text-sm text-brand-gray">{text}</p>
        {deposit && (
          <div className="flex w-full items-center gap-3 rounded-xl bg-brand-offwhite p-3 text-left">
            <PaymentLogo code={deposit.method} className="h-9 w-9" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-brand-navy">{formatFCFA(deposit.amount)} · {deposit.methodLabel}</p>
              <p className="truncate font-mono text-xs text-brand-gray">{deposit.reference}</p>
            </div>
          </div>
        )}
        {extra}
        <div className="grid w-full gap-2 sm:grid-cols-2">
          {next ? (
            <Button asChild className="sm:col-span-2">
              <Link href={next.href}>{next.label} <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          ) : null}
          <Button asChild variant={next ? "outline" : retry ? "default" : "outline"}>
            <Link href="/wallet">{retry ? "Réessayer la recharge" : "Mon portefeuille"}</Link>
          </Button>
          <Button asChild variant={next || retry ? "outline" : "default"}>
            <Link href="/services">Commander</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
