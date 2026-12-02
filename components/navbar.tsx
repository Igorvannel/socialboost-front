"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { LayoutDashboard, ListOrdered, LogOut, Plus, Settings, Shield, ShoppingBag, Wallet } from "lucide-react";
import { Logo } from "@/components/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isAdmin, useAuthStore } from "@/lib/store";
import { cn, formatFCFA, initials } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Accueil", desktopLabel: "Tableau de bord", icon: LayoutDashboard },
  { href: "/services", label: "Commander", desktopLabel: "Commander", icon: ShoppingBag },
  { href: "/orders", label: "Commandes", desktopLabel: "Mes commandes", icon: ListOrdered },
  { href: "/wallet", label: "Solde", desktopLabel: "Portefeuille", icon: Wallet },
];

function useSignOut() {
  const router = useRouter();
  const qc = useQueryClient();
  const logout = useAuthStore((s) => s.logout);
  return () => {
    logout();
    qc.clear();
    router.replace("/login");
  };
}

export function Navbar() {
  const pathname = usePathname() ?? "";
  const profile = useAuthStore((s) => s.profile);
  const admin = isAdmin(profile);
  const signOut = useSignOut();

  return (
    <header className="sticky top-0 z-40 border-b border-brand-gray-light/70 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="container flex h-16 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-8">
          <Link href="/dashboard" aria-label="SocialBoost, tableau de bord" className="shrink-0">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigation principale">
            {NAV.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active ? "bg-brand-blue/10 text-brand-blue" : "text-brand-gray hover:bg-brand-offwhite hover:text-brand-navy"
                  )}
                >
                  <item.icon className="h-4 w-4" aria-hidden />
                  {item.desktopLabel}
                </Link>
              );
            })}
            {admin && (
              <Link
                href="/admin/orders"
                aria-current={pathname.startsWith("/admin") ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  pathname.startsWith("/admin") ? "bg-brand-navy text-white" : "text-brand-gray hover:bg-brand-offwhite hover:text-brand-navy"
                )}
              >
                <Shield className="h-4 w-4" aria-hidden />
                Admin
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/wallet"
            className="group flex items-center gap-2 rounded-full border border-brand-gray-light bg-white py-1 pl-3 pr-1 text-sm transition-colors hover:border-brand-blue/50"
            aria-label={`Solde : ${formatFCFA(profile?.balance ?? 0)}. Recharger`}
          >
            <span className="font-semibold tabular-nums text-brand-navy">{profile ? formatFCFA(profile.balance) : "…"}</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-blue text-white transition-colors group-hover:bg-brand-blue-dark">
              <Plus className="h-4 w-4" aria-hidden />
            </span>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-navy text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
              aria-label="Mon compte"
            >
              {initials(profile?.fullName, profile?.username)}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <div className="px-3 py-2">
                <p className="truncate text-sm font-semibold text-brand-navy">{profile?.fullName || profile?.username}</p>
                <p className="truncate text-xs text-brand-gray">{profile?.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/wallet">
                  <Wallet className="h-4 w-4" aria-hidden /> Recharger mon solde
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="h-4 w-4" aria-hidden /> Mon compte
                </Link>
              </DropdownMenuItem>
              {admin && (
                <DropdownMenuItem asChild className="md:hidden">
                  <Link href="/admin/orders">
                    <Shield className="h-4 w-4" aria-hidden /> Administration
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={signOut} className="text-red-600 focus:bg-red-50 focus:text-red-700">
                <LogOut className="h-4 w-4" aria-hidden /> Se déconnecter
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

/** Phone navigation: the four destinations a customer needs, always one thumb away. */
export function BottomNav() {
  const pathname = usePathname() ?? "";
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-gray-light/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      aria-label="Navigation principale"
    >
      <ul className="grid grid-cols-4">
        {NAV.map((item) => {
          const active = pathname.startsWith(item.href);
          const primary = item.href === "/services";
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  active ? "text-brand-blue" : "text-brand-gray"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                    primary && !active && "bg-brand-blue text-white",
                    active && "bg-brand-blue/10"
                  )}
                >
                  <item.icon className="h-5 w-5" aria-hidden />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export { useSignOut };
