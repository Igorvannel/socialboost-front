import Link from "next/link";
import { Logo } from "@/components/logo";
import { AuthButtons } from "@/components/landing/auth-buttons";

export function PublicNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-gray-light/60 bg-white/85 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-3">
        <Link href="/" aria-label="SocialBoost, accueil" className="shrink-0">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Sections">
          <a href="#tarifs" className="text-sm font-medium text-brand-gray transition-colors hover:text-brand-navy">Tarifs</a>
          <a href="#comment-ca-marche" className="text-sm font-medium text-brand-gray transition-colors hover:text-brand-navy">Comment ça marche</a>
          <a href="#questions" className="text-sm font-medium text-brand-gray transition-colors hover:text-brand-navy">Questions</a>
        </nav>
        <AuthButtons />
      </div>
    </header>
  );
}
