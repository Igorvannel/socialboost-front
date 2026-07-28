"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { api, ApiError } from "@/lib/api";
import { Loader2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    fullName: "",
    phoneNumber: ""  // ✅ AJOUTÉ
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function update(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});
    try {
      await api.post("/api/auth/signup", form, { auth: false });
      toast.success("Compte créé avec succès. Vous pouvez vous connecter.");
      router.push("/login");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError("Inscription impossible. Réessayez.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
      <div className="flex min-h-screen items-center justify-center bg-brand-offwhite/60 px-4 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex justify-center">
            <Link href="/"><Logo /></Link>
          </div>
          <Card>
            <CardContent className="p-7">
              <h1 className="mb-1 text-xl font-semibold text-brand-navy">Créer un compte</h1>
              <p className="mb-6 text-sm text-brand-gray">Commencez à booster votre présence en quelques secondes.</p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName">Nom complet</Label>
                  <Input id="fullName" value={form.fullName} onChange={update("fullName")} required />
                  {fieldErrors.fullName && <p className="text-xs text-red-600">{fieldErrors.fullName}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="username">Nom d'utilisateur</Label>
                  <Input id="username" value={form.username} onChange={update("username")} required />
                  {fieldErrors.username && <p className="text-xs text-red-600">{fieldErrors.username}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={form.email} onChange={update("email")} required />
                  {fieldErrors.email && <p className="text-xs text-red-600">{fieldErrors.email}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phoneNumber">Numéro de téléphone</Label>
                  <Input
                      id="phoneNumber"
                      type="tel"
                      placeholder="+237 691 234 567"
                      value={form.phoneNumber}
                      onChange={update("phoneNumber")}
                      required
                  />
                  <p className="text-xs text-brand-gray">Format international : +237XXXXXXXXX</p>
                  {fieldErrors.phoneNumber && <p className="text-xs text-red-600">{fieldErrors.phoneNumber}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password">Mot de passe</Label>
                  <Input id="password" type="password" value={form.password} onChange={update("password")} required minLength={6} />
                  {fieldErrors.password && <p className="text-xs text-red-600">{fieldErrors.password}</p>}
                </div>

                {error && <p className="text-sm text-red-600">{error}</p>}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Créer mon compte
                </Button>
              </form>
            </CardContent>
          </Card>
          <p className="mt-6 text-center text-sm text-brand-gray">
            Déjà un compte ?{" "}
            <Link href="/login" className="font-medium text-brand-blue hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
  );
}