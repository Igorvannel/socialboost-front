"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { BarChart3, Boxes, PlugZap, ListOrdered, BadgePercent, Users, CreditCard } from "lucide-react";

const TABS = [
  { href: "/admin", label: "Vue d'ensemble", icon: BarChart3 },
  { href: "/admin/orders", label: "Commandes", icon: ListOrdered },
  { href: "/admin/services", label: "Catalogue", icon: Boxes },
  { href: "/admin/providers", label: "Fournisseurs", icon: PlugZap },
  { href: "/admin/pricing", label: "Tarification", icon: BadgePercent },
  { href: "/admin/payments", label: "Paiements", icon: CreditCard },
  { href: "/admin/users", label: "Utilisateurs", icon: Users },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="-mx-1 mb-6 flex gap-1 overflow-x-auto pb-1" aria-label="Administration">
      {TABS.map((t) => {
        const active = t.href === "/admin" ? pathname === "/admin" : pathname?.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors",
              active ? "bg-brand-navy text-white" : "bg-brand-offwhite text-brand-gray hover:text-brand-navy",
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
