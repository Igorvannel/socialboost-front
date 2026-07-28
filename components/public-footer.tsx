import Link from "next/link";
import { Logo } from "@/components/logo";

export function PublicFooter() {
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
              <p className="mb-3 text-sm font-semibold text-brand-navy">Produit</p>
              <ul className="space-y-2 text-sm text-brand-gray">
                <li><a href="#plateformes" className="hover:text-brand-navy">Plateformes</a></li>
                <li><a href="#tarifs" className="hover:text-brand-navy">Tarifs</a></li>
                <li><Link href="/register" className="hover:text-brand-navy">Créer un compte</Link></li>
              </ul>
            </div>
            <div>
              <p className="mb-3 text-sm font-semibold text-brand-navy">Compte</p>
              <ul className="space-y-2 text-sm text-brand-gray">
                <li><Link href="/login" className="hover:text-brand-navy">Connexion</Link></li>
                <li><Link href="/dashboard" className="hover:text-brand-navy">Tableau de bord</Link></li>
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
          <p>© {new Date().getFullYear()} SocialBoost — un produit de l'écosystème IGOR TEK.</p>
          <p>Fait avec soin à Douala, Cameroun.</p>
        </div>
      </div>
    </footer>
  );
}
