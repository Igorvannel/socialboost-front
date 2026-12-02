"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { Skeleton } from "@/components/ui/skeleton";
import { isAdmin, useAuthStore } from "@/lib/store";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const admin = isAdmin(profile);

  useEffect(() => {
    // The profile may still be loading: only a loaded profile without the ADMIN role is sent away.
    // The API checks the role on every /api/admin call anyway.
    if (profile && !admin) router.replace("/dashboard");
  }, [profile, admin, router]);

  if (!admin) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-10 w-full max-w-xl" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  return (
    <>
      <AdminNav />
      {children}
    </>
  );
}
