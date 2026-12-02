"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { HelpCircle, Loader2, LogOut } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, FormAlert } from "@/components/auth/auth-shell";
import { PasswordInput } from "@/components/auth/password-input";
import { PageHeader } from "@/components/page-header";
import { useSignOut } from "@/components/navbar";
import { api, ApiError } from "@/lib/api";
import { LEGAL } from "@/lib/ecosystem";
import { useAuthStore } from "@/lib/store";
import type { UserProfile } from "@/lib/types";
import { formatDay } from "@/lib/utils";

export default function SettingsPage() {
  const signOut = useSignOut();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Mon compte" description="Vos informations et la sécurité de votre compte." />
      <ProfileCard />
      <PasswordCard />
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" aria-hidden />
            <div>
              <p className="text-sm font-semibold text-brand-navy">Besoin d&apos;aide ?</p>
              <p className="text-sm text-brand-gray">Une question sur une commande ou une recharge : écrivez-nous avec le n° concerné.</p>
            </div>
          </div>
          <Button variant="outline" asChild className="shrink-0">
            <a href={LEGAL.contact} target="_blank" rel="noopener">Nous contacter</a>
          </Button>
        </CardContent>
      </Card>
      <Button variant="ghost" onClick={signOut} className="w-full text-red-600 hover:bg-red-50 hover:text-red-700 sm:w-auto">
        <LogOut className="h-4 w-4" /> Se déconnecter
      </Button>
    </div>
  );
}

function ProfileCard() {
  const profile = useAuthStore((s) => s.profile);
  const setProfile = useAuthStore((s) => s.setProfile);
  const qc = useQueryClient();
  const [fullName, setFullName] = useState(profile?.fullName ?? "");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setFullName(profile?.fullName ?? ""), [profile?.fullName]);

  const save = useMutation({
    mutationFn: () => api.put<UserProfile>("/api/users/me", { fullName: fullName.trim() }),
    onSuccess: (p) => {
      setProfile(p);
      qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Nom mis à jour");
    },
    onError: (e) => setError(e instanceof ApiError ? e.fieldErrors?.fullName ?? e.message : "Enregistrement impossible. Réessayez."),
  });
  const changed = fullName.trim() !== (profile?.fullName ?? "");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informations personnelles</CardTitle>
        {profile?.createdAt && <CardDescription>Client depuis le {formatDay(profile.createdAt)}</CardDescription>}
      </CardHeader>
      <CardContent className="pt-4">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            if (fullName.trim().length < 2) return setError("Indiquez votre nom");
            save.mutate();
          }}
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Nom complet</Label>
            <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" maxLength={80}
              aria-invalid={!!error} aria-describedby="fullName-error" />
            <FieldError id="fullName-error" message={error} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnly label="Email" value={profile?.email} />
            <ReadOnly label="Téléphone" value={profile?.phoneNumber ? prettyPhone(profile.phoneNumber) : "—"} />
          </div>
          <p className="text-xs text-brand-gray">
            L&apos;email et le téléphone servent à vous connecter. Pour les changer, contactez-nous.
          </p>
          <Button type="submit" disabled={!changed || save.isPending}>
            {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Enregistrer
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function ReadOnly({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium text-brand-navy">{label}</p>
      <p className="flex h-11 items-center truncate rounded-xl bg-brand-offwhite px-4 text-sm text-brand-gray">{value || "—"}</p>
    </div>
  );
}

function prettyPhone(p: string) {
  const m = p.match(/^\+237(\d{3})(\d{2})(\d{2})(\d{2})$/);
  return m ? `+237 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : p;
}

function PasswordCard() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: () => api.put("/api/users/me/password", { currentPassword: form.currentPassword, newPassword: form.newPassword }),
    onSuccess: () => {
      toast.success("Mot de passe modifié");
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    },
    onError: (e) => {
      if (e instanceof ApiError && e.fieldErrors && Object.keys(e.fieldErrors).length) setErrors(e.fieldErrors);
      else setAlert(e instanceof ApiError && e.status < 500 ? e.message : "Modification impossible pour le moment. Réessayez.");
    },
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setAlert(null);
    const next: Record<string, string> = {};
    if (!form.currentPassword) next.currentPassword = "Saisissez votre mot de passe actuel";
    if (form.newPassword.length < 6) next.newPassword = "6 caractères minimum";
    else if (form.newPassword === form.currentPassword) next.newPassword = "Choisissez un mot de passe différent de l'actuel";
    if (!next.newPassword && form.confirm !== form.newPassword) next.confirm = "Les deux mots de passe ne sont pas identiques";
    setErrors(next);
    if (Object.keys(next).length === 0) save.mutate();
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors(({ [k]: _removed, ...rest }) => rest);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mot de passe</CardTitle>
        <CardDescription>Choisissez un mot de passe que vous n&apos;utilisez nulle part ailleurs.</CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <form className="space-y-4" onSubmit={submit} noValidate>
          <FormAlert message={alert} />
          <div className="space-y-1.5">
            <Label htmlFor="currentPassword">Mot de passe actuel</Label>
            <PasswordInput id="currentPassword" autoComplete="current-password" value={form.currentPassword} onChange={set("currentPassword")}
              aria-invalid={!!errors.currentPassword} aria-describedby="currentPassword-error" />
            <FieldError id="currentPassword-error" message={errors.currentPassword} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="newPassword">Nouveau mot de passe</Label>
              <PasswordInput id="newPassword" autoComplete="new-password" value={form.newPassword} onChange={set("newPassword")}
                aria-invalid={!!errors.newPassword} aria-describedby="newPassword-error" />
              <FieldError id="newPassword-error" message={errors.newPassword} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm">Confirmer</Label>
              <PasswordInput id="confirm" autoComplete="new-password" value={form.confirm} onChange={set("confirm")}
                aria-invalid={!!errors.confirm} aria-describedby="confirm-error" />
              <FieldError id="confirm-error" message={errors.confirm} />
            </div>
          </div>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Changer le mot de passe
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
