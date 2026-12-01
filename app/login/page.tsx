"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [next, setNext] = useState("/dashboard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const target = safeNext(readQueryParam("next"));
    setNext(target);
    const id = readQueryParam("id");
    if (id) setIdentifier(id);
    // Déjà connecté : pas besoin de se reconnecter.
    useAuthStore.getState().hydrate();
    if (useAuthStore.getState().token) router.replace(target);
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    const id = identifier.trim();
    if (!id || !password) {
      setFieldErrors({
        ...(!id ? { username: "Saisissez votre email, votre numéro ou votre nom d'utilisateur" } : {}),
        ...(!password ? { password: "Saisissez votre mot de passe" } : {}),
      });
      return;
    }
    setLoading(true);
    try {
      const data = await api.post<Session>("/api/auth/signin", { username: id, password }, { auth: false });
      setAuth({ id: data.id, username: data.username, email: data.email, roles: data.roles, token: data.token });
      toast.success("Connexion réussie");
      router.replace(next);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.status >= 500 ? "Le service est momentanément indisponible. Réessayez dans un instant." : err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError("Connexion impossible. Vérifiez votre connexion internet et réessayez.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Connexion"
      subtitle="Content de vous revoir. Connectez-vous pour suivre vos commandes."
      footer={
        <>
          Pas encore de compte ?{" "}
          <Link href={authHref("/register", { next })} className="font-medium text-brand-blue hover:underline">
            Créer un compte gratuitement
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormAlert message={error} />

        <div className="space-y-1.5">
          <Label htmlFor="identifier">Email, téléphone ou nom d'utilisateur</Label>
          <Input
            id="identifier"
            name="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="vous@email.com ou 6XX XX XX XX"
            aria-invalid={!!fieldErrors.username}
            aria-describedby="identifier-error"
            autoFocus
          />
          <FieldError id="identifier-error" message={fieldErrors.username} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Mot de passe</Label>
          <PasswordInput
            id="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            aria-invalid={!!fieldErrors.password}
            aria-describedby="password-error"
          />
          <FieldError id="password-error" message={fieldErrors.password} />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Se connecter
        </Button>
      </form>
    </AuthShell>
  );
}
