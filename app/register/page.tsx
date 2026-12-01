"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { AuthShell, FieldError, FormAlert } from "@/components/auth/auth-shell";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api";
import { authHref, readQueryParam, safeNext } from "@/lib/auth-redirect";
import { useAuthStore } from "@/lib/store";

type Session = { token: string; id: number; username: string; email: string; roles: string[] };
type Field = "fullName" | "phoneNumber" | "email" | "password";
const FIELDS: Field[] = ["fullName", "phoneNumber", "email", "password"];

/** "691234567" -> "691 23 45 67". Un numéro saisi avec "+" (hors Cameroun) est laissé tel quel. */
function formatPhone(raw: string): string {
  if (raw.trim().startsWith("+")) return "+" + raw.replace(/[^\d]/g, "").slice(0, 15);
  const d = raw.replace(/\D/g, "").replace(/^(00)?237(?=\d{9})/, "").slice(0, 9);
  return [d.slice(0, 3), d.slice(3, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");
}
function phoneForApi(display: string): string {
  return display.startsWith("+") ? display : "+237" + display.replace(/\D/g, "");
}

function validate(form: Record<Field, string>): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  if (form.fullName.trim().length < 2) errors.fullName = "Indiquez votre nom";
  const phone = form.phoneNumber.replace(/\s/g, "");
  if (!phone) errors.phoneNumber = "Indiquez votre numéro de téléphone";
  else if (phone.startsWith("+") ? !/^\+\d{8,15}$/.test(phone) : !/^[26]\d{8}$/.test(phone))
    errors.phoneNumber = "Numéro à 9 chiffres, par exemple 691 23 45 67";
  if (!form.email.trim()) errors.email = "Indiquez votre adresse email";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errors.email = "Adresse email invalide";
  if (form.password.length < 6) errors.password = "6 caractères minimum";
  return errors;
}

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState<Record<Field, string>>({ fullName: "", phoneNumber: "", email: "", password: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [next, setNext] = useState("/dashboard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const refs = useRef<Partial<Record<Field, HTMLInputElement | null>>>({});

  useEffect(() => {
    const target = safeNext(readQueryParam("next"));
    setNext(target);
    useAuthStore.getState().hydrate();
    if (useAuthStore.getState().token) router.replace(target);
  }, [router]);

  const clientErrors = validate(form);
  const errorFor = (f: Field) => serverErrors[f] ?? (touched[f] ? clientErrors[f] : undefined);

  function update(f: Field, value: string) {
    setForm((prev) => ({ ...prev, [f]: f === "phoneNumber" ? formatPhone(value) : value }));
    if (serverErrors[f]) {
      setServerErrors((prev) => {
        const copy = { ...prev };
        delete copy[f];
        return copy;
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setTouched({ fullName: true, phoneNumber: true, email: true, password: true });
    const firstInvalid = FIELDS.find((f) => clientErrors[f]);
    if (firstInvalid) {
      refs.current[firstInvalid]?.focus();
      return;
    }

    const email = form.email.trim().toLowerCase();
    setLoading(true);
    try {
      await api.post(
        "/api/auth/signup",
        { fullName: form.fullName.trim(), phoneNumber: phoneForApi(form.phoneNumber), email, password: form.password },
        { auth: false }
      );
    } catch (err) {
      setLoading(false);
      if (err instanceof ApiError) {
        setServerErrors(err.fieldErrors ?? {});
        // Les erreurs rattachées à un champ s'affichent sous ce champ ; le bandeau ne sert qu'au reste.
        if (!err.fieldErrors || Object.keys(err.fieldErrors).length === 0) {
          setError(err.status >= 500 ? "Le service est momentanément indisponible. Réessayez dans un instant." : err.message);
        }
        const first = FIELDS.find((f) => err.fieldErrors?.[f]);
        if (first) refs.current[first]?.focus();
      } else {
        setError("Inscription impossible. Vérifiez votre connexion internet et réessayez.");
      }
      return;
    }

    // Compte créé : connexion automatique, le client arrive directement sur son espace.
    try {
      const data = await api.post<Session>("/api/auth/signin", { username: email, password: form.password }, { auth: false });
      setAuth({ id: data.id, username: data.username, email: data.email, roles: data.roles, token: data.token });
      toast.success("Bienvenue sur SocialBoost ! Votre compte est prêt.");
      router.replace(next);
    } catch {
      toast.success("Compte créé. Connectez-vous pour continuer.");
      router.replace(authHref("/login", { next, id: email }));
    }
  }

  const alreadyRegistered = serverErrors.email || serverErrors.phoneNumber;

  return (
    <AuthShell
      title="Créer un compte"
      subtitle="Gratuit et rapide : 4 informations et c'est parti."
      footer={
        <>
          Déjà un compte ?{" "}
          <Link href={authHref("/login", { next })} className="font-medium text-brand-blue hover:underline">
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormAlert message={error} />

        <div className="space-y-1.5">
          <Label htmlFor="fullName">Nom complet</Label>
          <Input
            id="fullName"
            ref={(el) => { refs.current.fullName = el; }}
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, fullName: true }))}
            autoComplete="name"
            placeholder="Ex. Awa Ngono"
            aria-invalid={!!errorFor("fullName")}
            aria-describedby="fullName-error"
            autoFocus
          />
          <FieldError id="fullName-error" message={errorFor("fullName")} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phoneNumber">Téléphone</Label>
          <div className="relative">
            {!form.phoneNumber.startsWith("+") && (
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center border-r border-brand-gray-light pl-4 pr-3 text-sm font-medium text-brand-navy">
                +237
              </span>
            )}
            <Input
              id="phoneNumber"
              ref={(el) => { refs.current.phoneNumber = el; }}
              type="tel"
              inputMode="tel"
              value={form.phoneNumber}
              onChange={(e) => update("phoneNumber", e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, phoneNumber: true }))}
              autoComplete="tel-national"
              placeholder="691 23 45 67"
              className={form.phoneNumber.startsWith("+") ? undefined : "pl-[4.75rem]"}
              aria-invalid={!!errorFor("phoneNumber")}
              aria-describedby="phoneNumber-help phoneNumber-error"
            />
          </div>
          {!errorFor("phoneNumber") && (
            <p id="phoneNumber-help" className="text-xs text-brand-gray">De préférence votre numéro Mobile Money.</p>
          )}
          <FieldError id="phoneNumber-error" message={errorFor("phoneNumber")} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            ref={(el) => { refs.current.email = el; }}
            type="email"
            inputMode="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="vous@email.com"
            aria-invalid={!!errorFor("email")}
            aria-describedby="email-error"
          />
          <FieldError id="email-error" message={errorFor("email")} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Mot de passe</Label>
          <PasswordInput
            id="password"
            ref={(el) => { refs.current.password = el; }}
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            autoComplete="new-password"
            aria-invalid={!!errorFor("password")}
            aria-describedby="password-help password-error"
          />
          {!errorFor("password") && <p id="password-help" className="text-xs text-brand-gray">6 caractères minimum.</p>}
          <FieldError id="password-error" message={errorFor("password")} />
        </div>

        {alreadyRegistered && (
          <p className="rounded-xl bg-brand-offwhite px-4 py-3 text-sm text-brand-navy">
            Vous avez déjà un compte ?{" "}
            <Link
              href={authHref("/login", { next, id: serverErrors.email ? form.email.trim().toLowerCase() : form.phoneNumber.replace(/\s/g, "") })}
              className="font-medium text-brand-blue hover:underline"
            >
              Connectez-vous ici
            </Link>
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Créer mon compte
        </Button>
      </form>
    </AuthShell>
  );
}
