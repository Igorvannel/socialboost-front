import Link from "next/link";
import { Logo } from "@/components/logo";
import { ECOSYSTEM, IGORTEK, LEGAL } from "@/lib/ecosystem";

const COLUMNS = [
  {
    title: "Produit",
    links: [
      { href: "/#tarifs", label: "Tarifs" },
      { href: "/#comment-ca-marche", label: "Comment ça marche" },
      { href: "/#questions", label: "Questions fréquentes" },
      { href: "/register", label: "Créer un compte" },
    ],
  },
  {
    title: "Aide",
    links: [
      { href: "/login", label: "Se connecter" },
      { href: "/orders", label: "Suivre une commande" },
      { href: LEGAL.contact, label: "Contacter IGOR TEK" },
    ],
  },
  {
    title: "Légal",
    links: [
      { href: LEGAL.notice, label: "Mentions légales" },
      { href: LEGAL.privacy, label: "Confidentialité" },
    ],
  },
];

/**
 * IGOR TEK common footer (same structure on every product: product / help / legal columns, ecosystem strip,
 * "un produit IGOR TEK" bar), in SocialBoost's colours: light, royal blue accents.
 */
export function PublicFooter() {
  return (
    <footer className="border-t border-brand-gray-light/70 bg-brand-offwhite/70">
      <div className="container pt-14 pb-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-gray">
              Abonnés, likes et vues pour Instagram, TikTok, Facebook, YouTube, Telegram et X, payés en FCFA et suivis en direct.
            </p>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="text-sm font-semibold text-brand-navy">{c.title}</p>
              <ul className="mt-4 space-y-2.5 text-sm text-brand-gray">
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.href.startsWith("/") ? (
                      <Link href={l.href} className="transition-colors hover:text-brand-blue">{l.label}</Link>
                    ) : (
                      <a href={l.href} className="transition-colors hover:text-brand-blue">{l.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-brand-gray-light bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-gray">L&apos;écosystème IGOR TEK</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {ECOSYSTEM.map((p) => (
              <a key={p.slug} href={p.url} target="_blank" rel="noopener"
                className="group flex items-center gap-3 rounded-xl border border-brand-gray-light px-3 py-2 transition-colors hover:border-brand-blue/50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.icon} alt="" width={28} height={28} className="h-7 w-7" />
                <span>
                  <span className="block text-sm font-semibold text-brand-navy group-hover:text-brand-blue">{p.name}</span>
                  <span className="block text-xs text-brand-gray">{p.domain}</span>
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-brand-gray-light/70 pt-6 text-sm text-brand-gray sm:flex-row sm:items-center sm:justify-between">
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
