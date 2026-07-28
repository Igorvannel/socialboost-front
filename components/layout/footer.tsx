"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { useAuthStore } from "@/lib/store";

export function Footer() {
    const pathname = usePathname();
    const { logout } = useAuthStore();
    const currentYear = new Date().getFullYear();

    // Masquer sur les pages d'auth et landing
    if (
        pathname === "/login" ||
        pathname === "/signup" ||
        pathname === "/register" ||
        pathname === "/"
    ) {
        return null;
    }

    return (
        <footer className="border-t border-brand-gray-light/60 bg-brand-offwhite/60">
            <div className="container flex flex-col gap-8 py-12">
                <div className="flex flex-col justify-between gap-8 md:flex-row">
                    <div className="max-w-sm">
                        <Logo />
                        <p className="mt-3 text-sm text-brand-gray">
                            Boost Your Reach. Grow Your Influence. La plateforme de croissance sociale pour créateurs,
                            entreprises et agences.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                        <div>
                            <p className="mb-3 text-sm font-semibold text-brand-navy">Navigation</p>
                            <ul className="space-y-2 text-sm text-brand-gray">
                                <li><Link href="/dashboard" className="hover:text-brand-navy">Tableau de bord</Link></li>
                                <li><Link href="/services" className="hover:text-brand-navy">Services</Link></li>
                                <li><Link href="/orders" className="hover:text-brand-navy">Commandes</Link></li>
                                <li><Link href="/wallet" className="hover:text-brand-navy">Portefeuille</Link></li>
                            </ul>
                        </div>
                        <div>
                            <p className="mb-3 text-sm font-semibold text-brand-navy">Compte</p>
                            <ul className="space-y-2 text-sm text-brand-gray">
                                <li><Link href="/profile" className="hover:text-brand-navy">Mon profil</Link></li>
                                <li>
                                    <button
                                        onClick={logout}
                                        className="text-red-500 hover:text-red-600 hover:underline"
                                    >
                                        Déconnexion
                                    </button>
                                </li>
                            </ul>
                        </div>
                        <div>
                            <p className="mb-3 text-sm font-semibold text-brand-navy">Écosystème</p>
                            <ul className="space-y-2 text-sm text-brand-gray">
                                <li>IGOR TEK</li>
                                <li>Igor SMS Gateway</li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col items-center justify-between gap-3 border-t border-brand-gray-light/60 pt-6 text-xs text-brand-gray sm:flex-row">
                    <p>© {currentYear} SocialBoost — un produit de l'écosystème IGOR TEK.</p>
                    <p>Fait avec soin à Douala, Cameroun.</p>
                </div>
            </div>
        </footer>
    );
}