"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { useSignOut } from "@/components/navbar";
import { ECOSYSTEM, IGORTEK, LEGAL } from "@/lib/ecosystem";

/** Footer of the signed-in area: same IGOR TEK model as the public footer (columns, ecosystem, signature). */
export function Footer() {
  const pathname = usePathname();
  const signOut = useSignOut();
  if (pathname === "/login" || pathname === "/signup" || pathname === "/register" || pathname === "/") return null;

  return (
    <footer className="border-t border-brand-gray-light/70 bg-brand-offwhite/70">
      <div className="container pt-12 pb-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-gray">
              Abonnés, likes et vues pour vos réseaux, payés en FCFA et suivis en direct.
            </p>
          </div>
          <nav aria-label="Navigation">
            <p className="text-sm font-semibold text-brand-navy">Navigation</p>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-gray">
              <li><Link href="/dashboard" className="hover:text-brand-blue">Tableau de bord</Link></li>
              <li><Link href="/services" className="hover:text-brand-blue">Commander</Link></li>
              <li><Link href="/orders" className="hover:text-brand-blue">Mes commandes</Link></li>
              <li><Link href="/wallet" className="hover:text-brand-blue">Portefeuille</Link></li>
            </ul>
          </nav>
          <nav aria-label="Compte">
            <p className="text-sm font-semibold text-brand-navy">Compte</p>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-gray">
              <li><Link href="/settings" className="hover:text-brand-blue">Mon compte</Link></li>
              <li><button type="button" onClick={signOut} className="text-red-600 hover:text-red-700">Se déconnecter</button></li>
            </ul>
          </nav>
          <nav aria-label="Aide et légal">
            <p className="text-sm font-semibold text-brand-navy">Aide & légal</p>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-gray">
              <li><a href={LEGAL.contact} className="hover:text-brand-blue">Contacter IGOR TEK</a></li>
              <li><a href={LEGAL.notice} className="hover:text-brand-blue">Mentions légales</a></li>
              <li><a href={LEGAL.privacy} className="hover:text-brand-blue">Confidentialité</a></li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-gray">L&apos;écosystème IGOR TEK</span>
          {ECOSYSTEM.map((p) => (
            <a key={p.slug} href={p.url} target="_blank" rel="noopener"
              className="flex items-center gap-2 rounded-xl border border-brand-gray-light bg-white px-2.5 py-1.5 text-sm font-semibold text-brand-navy hover:border-brand-blue/50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.icon} alt="" width={22} height={22} className="h-[22px] w-[22px]" />
              {p.name}
            </a>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-brand-gray-light/70 pt-6 text-sm text-brand-gray sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>© {new Date().getFullYear()} SocialBoost</span>
            <span aria-hidden>·</span>
            <a href={IGORTEK.url} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 hover:text-brand-navy">
              Un produit
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IGORTEK.icon} alt="" width={18} height={18} className="h-[18px] w-[18px]" />
              <span className="font-semibold text-brand-navy">{IGORTEK.name}</span>
            </a>
          </p>
          <span>🇨🇲 Douala, Cameroun</span>
        </div>
      </div>
    </footer>
  );
}
