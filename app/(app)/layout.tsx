"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { BottomNav, Navbar } from "@/components/navbar";
import { Footer } from "@/components/layout/footer";
import { LogoMark } from "@/components/logo";
import { useAuthStore } from "@/lib/store";
import { api } from "@/lib/api";
import type { UserProfile } from "@/lib/types";
import { authHref } from "@/lib/auth-redirect";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const setProfile = useAuthStore((s) => s.setProfile);
  // The session lives in localStorage: nothing can be decided before the first client render.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && !token) {
      const here = window.location.pathname + window.location.search;
      router.replace(authHref("/login", { next: here }));
    }
  }, [mounted, token, router]);

  // Profile and balance, refreshed when the customer comes back to the tab (e.g. after paying on SmartPay).
  // A 401 signs out in lib/api.ts, which sends back to the login page above.
  useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const p = await api.get<UserProfile>("/api/users/me");
      setProfile(p);
      return p;
    },
    enabled: mounted && !!token,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  if (!mounted || !token) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4" role="status" aria-live="polite">
        <LogoMark className="h-10 w-10 animate-pulse" />
        <span className="sr-only">Chargement de votre espace…</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-brand-white">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-card-hover">
        Aller au contenu
      </a>
      <Navbar />
      <main id="contenu" className="container flex-1 pb-12 pt-6 md:pt-8">
        {children}
      </main>
      <div className="pb-16 md:pb-0">
        <Footer />
      </div>
      <BottomNav />
    </div>
  );
}
