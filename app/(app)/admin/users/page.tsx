"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Ban, CheckCircle2, ChevronRight, Loader2, Minus, Plus, Search, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/empty-state";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ErrorState } from "@/components/error-state";
import { PageHeader } from "@/components/page-header";
import { api, ApiError } from "@/lib/api";
import { normalizeRoles, useAuthStore } from "@/lib/store";
import type { AdminUser, Transaction } from "@/lib/types";
import { cn, formatDate, formatFCFA, formatNumber, initials } from "@/lib/utils";

const ROLE_LABEL: Record<string, string> = { ROLE_ADMIN: "Admin", ROLE_USER: "Client", ROLE_RESELLER: "Revendeur" };
const PAGE = 30;

export default function AdminUsersPage() {
  const users = useQuery({ queryKey: ["admin", "users"], queryFn: () => api.get<AdminUser[]>("/api/users") });
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [openedId, setOpenedId] = useState<number | null>(null);

  const list = useMemo(() => {
    const q = search.trim().toLowerCase().replace(/\s/g, "");
    return [...(users.data ?? [])]
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
      .filter((u) => !q || [u.username, u.email, u.fullName, u.phoneNumber].some((v) => v?.toLowerCase().replace(/\s/g, "").includes(q)));
  }, [users.data, search]);
  const total = (users.data ?? []).reduce((s, u) => s + (Number(u.balance) || 0), 0);
  const opened = users.data?.find((u) => u.id === openedId) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Utilisateurs"
        description={users.data ? `${formatNumber(users.data.length)} comptes · ${formatFCFA(total)} de soldes clients au total.` : "Les comptes clients et leurs soldes."}
      />
      <div className="relative sm:max-w-sm">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-gray" aria-hidden />
        <Input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setShown(PAGE); }} placeholder="Nom, email, téléphone…" aria-label="Rechercher un utilisateur" className="pl-11" />
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {users.isLoading ? (
            <div className="space-y-3 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : users.isError ? (
            <ErrorState message="La liste des comptes n'a pas pu être chargée." onRetry={() => users.refetch()} />
          ) : list.length === 0 ? (
            <EmptyState className="m-5 border-0" icon={Users} title="Aucun compte trouvé" description="Essayez un autre nom, email ou numéro." />
          ) : (
            <>
              <ul className="divide-y divide-brand-gray-light/60">
                {list.slice(0, shown).map((u) => {
                  const roles = normalizeRoles(u.roles);
                  return (
                    <li key={u.id}>
                      <button type="button" onClick={() => setOpenedId(u.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-brand-offwhite/60 sm:px-5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-offwhite text-sm font-semibold text-brand-navy">
                          {initials(u.fullName, u.username)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium text-brand-navy">{u.fullName || u.username}</span>
                            {roles.includes("ROLE_ADMIN") && <Badge variant="navy" className="px-2 py-0.5">Admin</Badge>}
                            {!u.enabled && <Badge variant="red" className="px-2 py-0.5">Désactivé</Badge>}
                          </span>
                          <span className="block truncate text-xs text-brand-gray">{u.email}{u.phoneNumber ? ` · ${u.phoneNumber}` : ""}</span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-sm font-semibold tabular-nums text-brand-navy">{formatFCFA(u.balance)}</span>
                          <span className="block text-[11px] text-brand-gray">{u.lastLogin ? `vu ${formatDate(u.lastLogin)}` : "jamais connecté"}</span>
                        </span>
                        <ChevronRight className="hidden h-4 w-4 text-brand-gray/60 sm:block" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
              {list.length > shown && (
                <div className="border-t border-brand-gray-light/60 p-4 text-center">
                  <Button variant="outline" onClick={() => setShown((n) => n + PAGE)}>Afficher plus ({list.length - shown})</Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <UserDialog user={opened} onClose={() => setOpenedId(null)} />
    </div>
  );
}

function UserDialog({ user, onClose }: { user: AdminUser | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [direction, setDirection] = useState<"credit" | "debit">("credit");
  const [amount, setAmount] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [confirmAccess, setConfirmAccess] = useState(false);
  const me = useAuthStore((s) => s.profile);
  const access = useMutation({
    mutationFn: (enabled: boolean) => api.put(`/api/users/${user!.id}/enabled`, { enabled }),
    onSuccess: (_r, enabled) => {
      setConfirmAccess(false);
      toast.success(enabled ? "Compte réactivé" : "Compte désactivé : il ne peut plus se connecter");
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (e) => {
      setConfirmAccess(false);
      toast.error(e instanceof ApiError ? e.message : "Action impossible");
    },
  });
  const tx = useQuery({
    queryKey: ["admin", "users", user?.id, "transactions"],
    queryFn: () => api.get<Transaction[]>(`/api/transactions/user/${user!.id}`),
    enabled: !!user,
  });
  const adjust = useMutation({
    mutationFn: () =>
      api.post(`/api/orders/${direction === "credit" ? "add" : "deduct"}-balance?username=${encodeURIComponent(user!.username)}&amount=${Number(amount)}`),
    onSuccess: () => {
      toast.success(direction === "credit" ? `${formatFCFA(Number(amount))} crédités` : `${formatFCFA(Number(amount))} retirés`);
      setAmount("");
      setConfirming(false);
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (e) => {
      setConfirming(false);
      toast.error(e instanceof ApiError ? (/insufficient/i.test(e.message) ? "Solde du client insuffisant pour ce retrait" : e.message) : "Ajustement impossible");
    },
  });

  const value = Number(amount);
  const valid = Number.isFinite(value) && value > 0;

  return (
    <Dialog open={!!user} onOpenChange={(o) => { if (!o) { onClose(); setAmount(""); setConfirming(false); } }}>
      <DialogContent className="sm:max-w-xl">
        {user && (
          <>
            <DialogHeader>
              <DialogTitle>{user.fullName || user.username}</DialogTitle>
              <DialogDescription>
                {user.email}{user.phoneNumber ? ` · ${user.phoneNumber}` : ""} · identifiant {user.username}
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Info label="Solde" value={formatFCFA(user.balance)} strong />
              <Info label="Rôle" value={normalizeRoles(user.roles).map((r) => ROLE_LABEL[r] ?? r).join(", ") || "—"} />
              <Info label="Inscrit le" value={formatDate(user.createdAt)} />
              <Info label="Dernière connexion" value={formatDate(user.lastLogin)} />
            </div>

            <div className="mt-3 flex flex-col gap-2 rounded-xl border border-brand-gray-light p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-navy">
                  {user.enabled ? <CheckCircle2 className="h-4 w-4 text-brand-green-dark" aria-hidden /> : <Ban className="h-4 w-4 text-red-600" aria-hidden />}
                  {user.enabled ? "Compte actif" : "Compte désactivé"}
                </p>
                <p className="text-xs text-brand-gray">
                  {user.id === me?.id ? "Vous ne pouvez pas désactiver votre propre compte." : user.enabled ? "Un compte désactivé ne peut plus se connecter ni commander." : "Le client ne peut ni se connecter ni commander."}
                </p>
              </div>
              {user.id !== me?.id && (
                <Button size="sm" variant={user.enabled ? "outline" : "default"} className={user.enabled ? "border-red-200 text-red-700 hover:bg-red-50" : undefined}
                  onClick={() => (user.enabled ? setConfirmAccess(true) : access.mutate(true))} disabled={access.isPending}>
                  {access.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {user.enabled ? "Désactiver" : "Réactiver"}
                </Button>
              )}
            </div>
            <ConfirmDialog
              open={confirmAccess}
              onOpenChange={setConfirmAccess}
              title={`Désactiver le compte de ${user.fullName || user.username} ?`}
              description="Il ne pourra plus se connecter, et ses sessions ouvertes s'arrêtent tout de suite. Son solde et ses commandes sont conservés ; vous pourrez le réactiver."
              confirmLabel="Désactiver"
              destructive
              pending={access.isPending}
              onConfirm={() => access.mutate(false)}
            />

            <div className="mt-3 rounded-xl border border-brand-gray-light p-4">
              <p className="text-sm font-semibold text-brand-navy">Ajuster le solde</p>
              <p className="text-xs text-brand-gray">Geste commercial, correction d&apos;une recharge… Le mouvement apparaît dans l&apos;historique du client.</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(["credit", "debit"] as const).map((d) => (
                  <button key={d} type="button" onClick={() => { setDirection(d); setConfirming(false); }} aria-pressed={direction === d}
                    className={cn("flex h-10 items-center justify-center gap-1.5 rounded-xl border text-sm font-medium",
                      direction === d ? (d === "credit" ? "border-brand-green bg-brand-green/10 text-brand-green-dark" : "border-red-300 bg-red-50 text-red-700") : "border-brand-gray-light text-brand-gray")}>
                    {d === "credit" ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                    {d === "credit" ? "Créditer" : "Retirer"}
                  </button>
                ))}
              </div>
              <Label htmlFor="adjust-amount" className="sr-only">Montant en FCFA</Label>
              <div className="relative mt-2">
                <Input id="adjust-amount" type="number" inputMode="numeric" min={1} value={amount} placeholder="Montant"
                  onChange={(e) => { setAmount(e.target.value); setConfirming(false); }} className="pr-16" />
                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-brand-gray">FCFA</span>
              </div>
              {confirming ? (
                <div className="mt-3 space-y-2 rounded-xl bg-brand-offwhite p-3 text-sm">
                  <p className="text-brand-navy">
                    {direction === "credit" ? "Créditer" : "Retirer"} <strong>{formatFCFA(value)}</strong> {direction === "credit" ? "sur" : "du"} solde de {user.fullName || user.username} ?
                    Nouveau solde : <strong>{formatFCFA((Number(user.balance) || 0) + (direction === "credit" ? value : -value))}</strong>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" size="sm" onClick={() => setConfirming(false)} disabled={adjust.isPending}>Annuler</Button>
                    <Button size="sm" variant={direction === "debit" ? "destructive" : "default"} onClick={() => adjust.mutate()} disabled={adjust.isPending}>
                      {adjust.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Confirmer
                    </Button>
                  </div>
                </div>
              ) : (
                <Button className="mt-3 w-full" disabled={!valid} onClick={() => setConfirming(true)}>Continuer</Button>
              )}
            </div>

            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold text-brand-navy">Derniers mouvements</p>
              {tx.isLoading ? (
                <Skeleton className="h-24" />
              ) : (tx.data ?? []).length === 0 ? (
                <p className="text-sm text-brand-gray">Aucun mouvement.</p>
              ) : (
                <ul className="max-h-64 divide-y divide-brand-gray-light/60 overflow-y-auto rounded-xl border border-brand-gray-light/70">
                  {(tx.data ?? []).slice(0, 30).map((t) => {
                    const out = t.type === "order_payment" || (t.type === "admin_adjustment" && t.amount < 0);
                    return (
                      <li key={t.id} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                        <span className="min-w-0">
                          <span className="block truncate text-brand-navy">{t.description || t.type}</span>
                          <span className="text-brand-gray">{formatDate(t.createdAt)}</span>
                        </span>
                        <span className={cn("shrink-0 font-semibold tabular-nums", out ? "text-brand-navy" : "text-brand-green-dark")}>
                          {out ? "−" : "+"} {formatNumber(Math.abs(t.amount))} F
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Info({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded-xl bg-brand-offwhite px-3 py-2">
      <p className="text-xs text-brand-gray">{label}</p>
      <p className={cn("truncate text-brand-navy", strong && "font-semibold")}>{value}</p>
    </div>
  );
}
