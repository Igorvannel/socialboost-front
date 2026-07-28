import type { Metadata } from "next";
import { Toaster } from "sonner";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "SocialBoost — Boost Your Reach. Grow Your Influence.",
  description:
    "SocialBoost aide créateurs, entreprises et agences à développer leur audience sur Instagram, TikTok, YouTube, Facebook et Telegram.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        {/* Poppins chargée via lien classique plutôt que next/font/google :
            aucune dépendance réseau au moment du build (utile derrière un
            proxy/CI/Docker à accès réseau restreint), seulement au runtime
            dans le navigateur de l'utilisateur. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <QueryProvider>
          {children}
          <Toaster position="top-right" richColors />
        </QueryProvider>
      </body>
    </html>
  );
}
