import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export function PublicNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-gray-light/60 bg-white/85 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <a href="#plateformes" className="text-sm font-medium text-brand-gray transition-colors hover:text-brand-navy">
            Plateformes
          </a>
          <a href="#tarifs" className="text-sm font-medium text-brand-gray transition-colors hover:text-brand-navy">
            Tarifs
          </a>
          <a href="#comment-ca-marche" className="text-sm font-medium text-brand-gray transition-colors hover:text-brand-navy">
            Comment ça marche
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/login">Connexion</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/register">Créer un compte</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
