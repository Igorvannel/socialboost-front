"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/layout/footer";
import { useAuthStore } from "@/lib/store";
import { api } from "@/lib/api";
import type { UserProfile } from "@/lib/types";
import { authHref } from "@/lib/auth-redirect";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { token, user, setProfile, logout, hydrate } = useAuthStore();
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // ✅ Hydrater le store au chargement
  useEffect(() => {
    hydrate(); // Force l'hydratation depuis localStorage
    setIsHydrated(true);
  }, []);

  // ✅ Vérifier l'authentification après hydratation
  useEffect(() => {
    if (!isHydrated) return;

    const stored = localStorage.getItem("socialboost-auth");
    let hasValidToken = false;

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.state?.token) {
          hasValidToken = true;
        }
      } catch (e) {
        console.error("❌ Erreur lecture localStorage:", e);
      }
    }

    // Si pas de token, rediriger vers login
    if (!token && !hasValidToken) {
      router.replace(authHref("/login", { next: pathname }));
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, [token, isHydrated, router]);

  // ✅ Récupérer le profil si token présent
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["profile", token],
    queryFn: async () => {
      if (!token) {
        // Essayer de récupérer depuis localStorage
        const stored = localStorage.getItem("socialboost-auth");
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (parsed.state?.token) {
              // ✅ CORRECTION : Passer un objet vide au lieu du token
              const profile = await api.get<UserProfile>("/api/users/me", {});
              setProfile(profile);
              return profile;
            }
          } catch (e) {
            console.error("❌ Erreur récupération token:", e);
          }
        }
        throw new Error("Token manquant");
      }

      // ✅ CORRECTION : Passer un objet vide au lieu du token
      const profile = await api.get<UserProfile>("/api/users/me", {});
      setProfile(profile);
      return profile;
    },
    enabled: isHydrated && !!token,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // ✅ Gérer les erreurs d'authentification
  useEffect(() => {
    if (profile === null && !profileLoading && isHydrated) {
      // Si le profil est null et qu'on n'est pas en chargement
      logout();
      router.replace(authHref("/login", { next: pathname }));
    }
  }, [profile, profileLoading, isHydrated, logout, router]);

  // ✅ Chargement
  if (isLoading || (isHydrated && !token)) {
    return (
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-blue border-t-transparent" />
        </div>
    );
  }

  return (
      <div className="flex min-h-screen flex-col bg-brand-white">
        <Navbar />
        <main className="flex-1 container py-8">{children}</main>
        <Footer />
      </div>
  );
}