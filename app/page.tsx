import Link from "next/link";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PriceTag } from "@/components/price-tag";
import { PlatformIcon, platformLabel, PLATFORMS } from "@/components/platform-icon";
import {
  Users,
  Heart,
  Eye,
  MessageCircle,
  Share2,
  BarChart3,
  Megaphone,
  ArrowRight,
  ShieldCheck,
  Zap,
  Headphones,
} from "lucide-react";

const FEATURES = [
  { icon: Users, title: "Followers", desc: "Une audience réelle et grandissante sur chaque plateforme." },
  { icon: Heart, title: "Likes", desc: "Plus d'engagement visible dès les premières minutes." },
  { icon: Eye, title: "Vues", desc: "Une portée qui déclenche les algorithmes de recommandation." },
  { icon: MessageCircle, title: "Commentaires", desc: "Des conversations qui donnent vie à vos publications." },
  { icon: Share2, title: "Partages", desc: "Une diffusion organique qui prolonge chaque campagne." },
  { icon: BarChart3, title: "Analytics", desc: "Suivez la progression de chaque commande en temps réel." },
];

const SAMPLE_SERVICES = [
  { platform: "instagram" as const, name: "Followers Instagram — Réels & actifs", price: 3500 },
  { platform: "tiktok" as const, name: "Vues TikTok — Livraison rapide", price: 900 },
  { platform: "youtube" as const, name: "Abonnés YouTube — Haute qualité", price: 6200 },
];

const STEPS = [
  { title: "Choisissez votre service", desc: "Sélectionnez la plateforme et la catégorie : followers, likes, vues, commentaires..." },
  { title: "Indiquez votre lien", desc: "Collez le lien de votre profil ou de votre publication, et la quantité souhaitée." },
  { title: "Suivez la progression", desc: "Votre commande démarre automatiquement, avec un statut mis à jour en temps réel." },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />

      {/* Hero */}
      <section className="container grid grid-cols-1 items-center gap-12 py-16 md:py-24 lg:grid-cols-2">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-blue/10 px-3 py-1 text-xs font-medium text-brand-blue">
            <Zap className="h-3.5 w-3.5" /> Un produit de l'écosystème IGOR TEK
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-brand-navy sm:text-5xl">
            Boost Your Reach.
            <br />
            Grow Your <span className="text-brand-blue">Influence.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base text-brand-gray sm:text-lg">
            SocialBoost fournit aux créateurs de contenu, entreprises et agences marketing une croissance
            réelle et mesurable sur Instagram, TikTok, YouTube, Facebook et Telegram — commande en quelques
            secondes, suivi en temps réel.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/register">
                Créer un compte gratuitement <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="#tarifs">Voir les tarifs</a>
            </Button>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-6 text-xs text-brand-gray">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-brand-green-dark" /> Paiement sécurisé</span>
            <span className="flex items-center gap-1.5"><Zap className="h-4 w-4 text-brand-blue" /> Démarrage rapide</span>
            <span className="flex items-center gap-1.5"><Headphones className="h-4 w-4 text-brand-navy" /> Support réactif</span>
          </div>
        </div>

        <GrowthPreviewCard />
      </section>

      {/* Plateformes */}
      <section id="plateformes" className="border-y border-brand-gray-light/60 bg-brand-offwhite/50 py-14">
        <div className="container">
          <p className="mb-8 text-center text-sm font-medium text-brand-gray">Compatible avec les plateformes que vous utilisez déjà</p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
            {PLATFORMS.map((p) => (
              <div key={p} className="flex items-center gap-2 text-brand-navy">
                <PlatformIcon platform={p} className="h-5 w-5" />
                <span className="text-sm font-medium">{platformLabel(p)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container py-20">
        <div className="mx-auto mb-12 max-w-xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-brand-navy">Tout ce qu'il faut pour grandir</h2>
          <p className="mt-3 text-brand-gray">Une seule plateforme pour piloter la croissance de tous vos comptes sociaux.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="p-0">
              <CardContent className="p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-blue/10">
                  <f.icon className="h-5 w-5 text-brand-blue" />
                </div>
                <p className="mb-1.5 font-semibold text-brand-navy">{f.title}</p>
                <p className="text-sm text-brand-gray">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Comment ça marche */}
      <section id="comment-ca-marche" className="bg-brand-navy py-20">
        <div className="container">
          <h2 className="mb-12 text-center text-3xl font-semibold tracking-tight text-white">Comment ça marche</h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.title} className="relative">
                <span className="text-sm font-semibold text-brand-blue">Étape {i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm text-white/60">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tarifs (aperçu) */}
      <section id="tarifs" className="container py-20">
        <div className="mx-auto mb-12 max-w-xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-brand-navy">Un aperçu de nos tarifs</h2>
          <p className="mt-3 text-brand-gray">Des prix transparents, par tranche de 1000 unités. Le catalogue complet vous attend après inscription.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {SAMPLE_SERVICES.map((s) => (
            <Card key={s.name} className="p-0">
              <CardContent className="p-6">
                <PlatformIcon platform={s.platform} className="mb-4 h-5 w-5" />
                <p className="mb-4 text-sm font-medium text-brand-navy">{s.name}</p>
                <div className="flex items-end justify-between">
                  <PriceTag amount={s.price} className="text-xl" />
                  <span className="text-xs text-brand-gray">/ 1000</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="container pb-20">
        <div className="flex flex-col items-center gap-6 rounded-2xl bg-brand-blue px-8 py-14 text-center">
          <h2 className="max-w-lg text-3xl font-semibold tracking-tight text-white">
            Prêt à faire grandir votre audience ?
          </h2>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/register">
              Créer un compte <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

function GrowthPreviewCard() {
  return (
    <div className="relative animate-fade-up [animation-delay:150ms]">
      <div className="rounded-2xl border border-brand-gray-light/70 bg-white p-6 shadow-card-hover">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs text-brand-gray">Followers Instagram</p>
            <p className="text-2xl font-semibold text-brand-navy">+12 480</p>
          </div>
          <span className="rounded-full bg-brand-green/10 px-2.5 py-1 text-xs font-medium text-brand-green-dark">
            +38% ce mois-ci
          </span>
        </div>

        <svg viewBox="0 0 320 120" className="w-full">
          <polyline
            points="0,100 40,90 80,95 120,70 160,75 200,45 240,50 280,20 320,10"
            fill="none"
            stroke="#22C55E"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="240"
            className="animate-draw-line"
          />
          <polyline
            points="0,110 40,108 80,105 120,102 160,98 200,95 240,90 280,86 320,80"
            fill="none"
            stroke="#E5E9F0"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-brand-gray-light/60 pt-5">
          <div>
            <p className="text-xs text-brand-gray">Commandes</p>
            <p className="text-sm font-semibold text-brand-navy">1 204</p>
          </div>
          <div>
            <p className="text-xs text-brand-gray">En cours</p>
            <p className="text-sm font-semibold text-brand-blue">18</p>
          </div>
          <div>
            <p className="text-xs text-brand-gray">Terminées</p>
            <p className="text-sm font-semibold text-brand-green-dark">1 186</p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-6 hidden rounded-xl border border-brand-gray-light/70 bg-white p-3 shadow-card-hover sm:flex sm:items-center sm:gap-2">
        <Megaphone className="h-4 w-4 text-brand-blue" />
        <span className="text-xs font-medium text-brand-navy">Nouvelle commande lancée</span>
      </div>
    </div>
  );
}
