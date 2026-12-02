import Link from "next/link";
import { ArrowRight, Check, CreditCard, Eye, Heart, KeyRound, Link2, ListChecks, RotateCcw, Share2, Smartphone, Users } from "lucide-react";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { PriceList } from "@/components/landing/price-list";
import { Button } from "@/components/ui/button";
import { PlatformIcon, platformLabel, PLATFORMS } from "@/components/platform-icon";

const OFFER = [
  { icon: Users, title: "Abonnés et membres", desc: "Pour votre profil, votre page, votre chaîne ou votre canal Telegram." },
  { icon: Heart, title: "Likes et réactions", desc: "Sur vos photos, vidéos, Reels et publications." },
  { icon: Eye, title: "Vues", desc: "Vidéos, Reels, stories, Shorts et publications Telegram." },
  { icon: Share2, title: "Partages et enregistrements", desc: "Pour que vos publications circulent plus loin." },
];

const STEPS = [
  { icon: CreditCard, title: "Créez votre compte et rechargez", desc: "Inscription gratuite en 1 minute. Rechargez votre solde avec MTN Mobile Money ou Orange Money, sans frais." },
  { icon: Link2, title: "Choisissez un service et collez votre lien", desc: "Le prix s'affiche avant de payer. Nous ne demandons jamais votre mot de passe : seulement le lien public." },
  { icon: ListChecks, title: "Suivez la livraison", desc: "Chaque commande a son statut et sa progression. Ce qui n'est pas livré vous est remboursé sur votre solde." },
];

const FAQ = [
  {
    q: "Faut-il donner le mot de passe de mon compte ?",
    a: "Non, jamais. Nous avons seulement besoin du lien de votre profil ou de votre publication. Le compte doit simplement être public pendant la livraison.",
  },
  {
    q: "Comment payer ?",
    a: "Vous rechargez d'abord votre solde SocialBoost par Mobile Money (MTN ou Orange Money) sur la page de paiement sécurisée SmartPay. Vos commandes sont ensuite payées avec ce solde, en francs CFA.",
  },
  {
    q: "Combien de temps prend une commande ?",
    a: "La plupart des commandes démarrent dans les minutes qui suivent. Certains services livrent progressivement, c'est indiqué sur le service. Vous suivez l'avancement dans « Mes commandes ».",
  },
  {
    q: "Et si ma commande n'est pas livrée entièrement ?",
    a: "Si une commande est annulée, elle vous est remboursée sur votre solde. Si elle n'est livrée qu'en partie, la part non livrée vous est remboursée automatiquement. Tant qu'une commande est « En préparation », vous pouvez aussi l'annuler vous-même.",
  },
  {
    q: "Que veut dire « garantie 30 jours » ?",
    a: "Sur les services garantis, si le nombre baisse pendant la période indiquée, ouvrez la commande dans « Mes commandes » et touchez « Demander la recharge » : la baisse est recomplétée gratuitement. Pour tout autre souci, contactez-nous avec votre n° de commande.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />

      <main>
        <section className="container grid grid-cols-1 items-center gap-12 py-12 md:py-20 lg:grid-cols-[1.1fr_1fr]">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-blue/10 px-3 py-1 text-xs font-medium text-brand-blue">
              <Smartphone className="h-3.5 w-3.5" aria-hidden /> Payez en Mobile Money, en FCFA
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-brand-navy sm:text-5xl">
              Plus d&apos;abonnés, de likes et de vues <span className="text-brand-blue">pour vos réseaux.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-brand-gray sm:text-lg">
              Instagram, TikTok, Facebook, YouTube, Telegram et X. Rechargez avec MTN ou Orange Money, commandez en une minute
              et suivez la livraison en direct.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/register">
                  Créer mon compte gratuit <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#tarifs">Voir les tarifs</a>
              </Button>
            </div>
            <ul className="mt-8 grid gap-2 text-sm text-brand-navy sm:grid-cols-3 sm:gap-4">
              <li className="flex items-center gap-2"><KeyRound className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden /> Aucun mot de passe demandé</li>
              <li className="flex items-center gap-2"><CreditCard className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden /> MTN et Orange Money</li>
              <li className="flex items-center gap-2"><RotateCcw className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden /> Remboursé si non livré</li>
            </ul>
          </div>

          <OrderPreview />
        </section>

        <section className="border-y border-brand-gray-light/60 bg-brand-offwhite/50 py-10" aria-label="Réseaux disponibles">
          <div className="container">
            <p className="mb-6 text-center text-sm font-medium text-brand-gray">Disponible pour</p>
            <ul className="grid grid-cols-3 gap-y-5 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-10">
              {PLATFORMS.map((p) => (
                <li key={p} className="flex flex-col items-center gap-1.5 text-brand-navy sm:flex-row sm:gap-2">
                  <PlatformIcon platform={p} className="h-5 w-5" />
                  <span className="text-xs font-medium sm:text-sm">{platformLabel(p)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="container py-16 md:py-20" aria-labelledby="offre">
          <div className="mx-auto mb-10 max-w-xl text-center">
            <h2 id="offre" className="text-3xl font-semibold tracking-tight text-brand-navy">Ce que vous pouvez commander</h2>
            <p className="mt-3 text-brand-gray">Des services choisis pour chaque réseau, avec le prix affiché avant de payer.</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {OFFER.map((f) => (
              <div key={f.title} className="rounded-2xl border border-brand-gray-light/70 bg-white p-6 shadow-card">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-blue/10">
                  <f.icon className="h-5 w-5 text-brand-blue" aria-hidden />
                </div>
                <p className="mb-1.5 font-semibold text-brand-navy">{f.title}</p>
                <p className="text-sm text-brand-gray">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="comment-ca-marche" className="scroll-mt-16 bg-brand-navy py-16 md:py-20" aria-labelledby="how">
          <div className="container">
            <h2 id="how" className="mb-12 text-center text-3xl font-semibold tracking-tight text-white">Comment ça marche</h2>
            <ol className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="rounded-2xl bg-white/5 p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue text-white">
                      <step.icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="text-sm font-semibold text-white/70">Étape {i + 1}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="tarifs" className="container scroll-mt-16 py-16 md:py-20" aria-labelledby="prices">
          <div className="mx-auto mb-10 max-w-xl text-center">
            <h2 id="prices" className="text-3xl font-semibold tracking-tight text-brand-navy">Nos tarifs</h2>
            <p className="mt-3 text-brand-gray">Prix pour 1 000, en francs CFA, mis à jour en direct. Vous ne payez que la quantité commandée.</p>
          </div>
          <PriceList />
        </section>

        <section id="questions" className="scroll-mt-16 border-t border-brand-gray-light/60 bg-brand-offwhite/50 py-16 md:py-20" aria-labelledby="faq">
          <div className="container max-w-3xl">
            <h2 id="faq" className="mb-8 text-center text-3xl font-semibold tracking-tight text-brand-navy">Questions fréquentes</h2>
            <div className="space-y-3">
              {FAQ.map((f) => (
                <details key={f.q} className="group rounded-2xl border border-brand-gray-light/70 bg-white p-5 shadow-card [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-brand-navy">
                    {f.q}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-offwhite text-brand-gray transition-transform group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-brand-gray">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="container py-16">
          <div className="flex flex-col items-center gap-6 rounded-2xl bg-brand-blue px-6 py-12 text-center sm:px-8 sm:py-14">
            <h2 className="max-w-lg text-2xl font-semibold tracking-tight text-white sm:text-3xl">Prêt à faire grandir votre audience ?</h2>
            <p className="max-w-md text-white/80">Inscription gratuite, sans engagement. Vous ne payez que ce que vous commandez.</p>
            <Button size="lg" variant="secondary" asChild className="bg-white text-brand-navy hover:bg-brand-offwhite">
              <Link href="/register">
                Créer mon compte <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

/** Illustration of an order being followed (labelled "exemple": no invented statistics). */
function OrderPreview() {
  const steps = [
    { label: "Commande payée", done: true },
    { label: "Envoyée au réseau de livraison", done: true },
    { label: "Livraison en cours", done: false },
  ];
  return (
    <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:150ms]" aria-hidden>
      <div className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] bg-brand-blue/10 blur-2xl" />
      <div className="rounded-2xl border border-brand-gray-light/70 bg-white p-6 shadow-card-hover">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-brand-offwhite px-2.5 py-1 text-[11px] font-medium text-brand-gray">Exemple de suivi</span>
          <span className="rounded-full bg-brand-blue/10 px-2.5 py-1 text-[11px] font-medium text-brand-blue">En cours</span>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-offwhite">
            <PlatformIcon platform="instagram" className="h-6 w-6" />
          </span>
          <div>
            <p className="font-semibold text-brand-navy">Abonnés Instagram</p>
            <p className="font-mono text-xs text-brand-gray">instagram.com/votre_compte</p>
          </div>
        </div>
        <div className="mt-5">
          <div className="h-2 overflow-hidden rounded-full bg-brand-gray-light/70">
            <div className="h-full w-3/5 rounded-full bg-brand-blue" />
          </div>
        </div>
        <ul className="mt-5 space-y-3">
          {steps.map((s) => (
            <li key={s.label} className="flex items-center gap-3 text-sm">
              <span className={`flex h-6 w-6 items-center justify-center rounded-full ${s.done ? "bg-brand-green text-white" : "border-2 border-brand-blue bg-white"}`}>
                {s.done && <Check className="h-3.5 w-3.5" />}
              </span>
              <span className={s.done ? "text-brand-gray" : "font-medium text-brand-navy"}>{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
