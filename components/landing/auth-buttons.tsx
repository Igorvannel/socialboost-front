"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store";

/** Visitors see "sign in / sign up"; a signed-in customer goes straight back to their space. */
export function AuthButtons() {
  const token = useAuthStore((s) => s.token);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (mounted && token) {
    return (
      <Button size="sm" asChild>
        <Link href="/dashboard">Mon espace</Link>
      </Button>
    );
  }
  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <Button variant="ghost" size="sm" asChild className="px-3">
        <Link href="/login">Connexion</Link>
      </Button>
      <Button size="sm" asChild className="px-3 sm:px-4">
        <Link href="/register">
          <span className="sm:hidden">S&apos;inscrire</span>
          <span className="hidden sm:inline">Créer un compte</span>
        </Link>
      </Button>
    </div>
  );
}
