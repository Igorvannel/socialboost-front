import Link from "next/link";
import { CreditCard, LineChart, Sparkles } from "lucide-react";
import { Logo, LogoMark } from "@/components/logo";

const POINTS = [
  { icon: Sparkles, title: "Instagram, TikTok, YouTube, Facebook, Telegram", text: "Abonnés, likes et vues pour tous vos réseaux." },
  { icon: CreditCard, title: "Paiement Mobile Money", text: "Rechargez votre compte avec MTN ou Orange Money, en francs CFA." },
  { icon: LineChart, title: "Suivi de chaque commande", text: "Vos commandes et votre solde, au même endroit." },
];

/** Mise en page commune connexion / inscription : formulaire seul sur mobile, panneau de marque à gauche sur grand écran. */
export function AuthShell({ title, subtitle, children, footer }: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-brand-white">
      <aside className="relative hidden w-[44%] max-w-xl flex-col justify-between overflow-hidden bg-brand-navy p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-blue/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-brand-blue/20 blur-3xl" />
        <Link href="/" className="relative flex items-center gap-2.5 text-white">
          <LogoMark variant="mono" className="h-9 w-9" />
          <span className="text-xl font-semibold">SocialBoost</span>
        </Link>
        <div className="relative">
          <h2 className="text-3xl font-semibold leading-tight">Faites grandir vos réseaux, simplement.</h2>
          <ul className="mt-10 space-y-6">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-white/10">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-medium">{title}</span>
                  <span className="block text-sm text-white/70">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/50">© {new Date().getFullYear()} SocialBoost · IGOR TEK</p>
      </aside>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 flex justify-center lg:hidden"><Logo /></Link>
          <h1 className="text-2xl font-semibold text-brand-navy">{title}</h1>
          <p className="mt-1.5 text-sm text-brand-gray">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-8 text-center text-sm text-brand-gray">{footer}</div>
        </div>
      </main>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string | null }) {
  if (!message) return null;
  return <p id={id} className="text-xs text-red-600" role="alert">{message}</p>;
}

export function FormAlert({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{message}</div>
  );
}
