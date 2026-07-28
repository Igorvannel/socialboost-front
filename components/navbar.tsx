"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { PriceTag } from "@/components/price-tag";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/lib/store";
import { LayoutDashboard, ShoppingBag, ListOrdered, Wallet, Settings, LogOut, Shield, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const NAV = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/services", label: "Nouvelle commande", icon: ShoppingBag },
  { href: "/orders", label: "Commandes", icon: ListOrdered },
  { href: "/wallet", label: "Portefeuille", icon: Wallet },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, logout } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = profile?.roles?.includes("ROLE_ADMIN");

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-brand-gray-light/70 bg-white/90 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/dashboard">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active ? "bg-brand-offwhite text-brand-navy" : "text-brand-gray hover:text-brand-navy"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            {isAdmin && (
              <Link
                href="/admin/services"
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  pathname?.startsWith("/admin") ? "bg-brand-offwhite text-brand-navy" : "text-brand-gray hover:text-brand-navy"
                )}
              >
                <Shield className="h-4 w-4" />
                Admin
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/wallet"
            className="hidden items-center gap-2 rounded-xl bg-brand-offwhite px-3.5 py-2 sm:flex"
          >
            <span className="text-xs text-brand-gray">Solde</span>
            <PriceTag amount={profile?.balance ?? 0} className="text-sm" />
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-navy text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-brand-blue">
              {profile?.username?.slice(0, 2).toUpperCase() ?? "SB"}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <div className="px-3 py-2">
                <p className="text-sm font-medium text-brand-navy">{profile?.username}</p>
                <p className="text-xs text-brand-gray">{profile?.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="h-4 w-4" /> Paramètres
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleLogout} className="text-red-600 focus:bg-red-50">
                <LogOut className="h-4 w-4" /> Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            className="flex h-10 w-10 items-center justify-center rounded-lg text-brand-navy md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Ouvrir le menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="flex flex-col gap-1 border-t border-brand-gray-light/70 bg-white p-3 md:hidden">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-brand-navy hover:bg-brand-offwhite"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin/services"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-brand-navy hover:bg-brand-offwhite"
            >
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
