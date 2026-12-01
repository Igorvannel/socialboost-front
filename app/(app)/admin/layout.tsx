"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { AdminNav } from "@/components/admin-nav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const isAdmin = profile?.roles?.includes("ROLE_ADMIN");

  useEffect(() => {
    // profile peut être encore null le temps du premier chargement ; on ne redirige
    // que lorsque le profil est chargé et confirme l'absence du rôle ADMIN.
    if (profile && !isAdmin) {
      router.replace("/dashboard");
    }
  }, [profile, isAdmin, router]);

  if (profile && !isAdmin) return null;

  return (
    <>
      <AdminNav />
      {children}
    </>
  );
}
