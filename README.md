# SocialBoost — Frontend

Frontend Next.js 14 (App Router, TypeScript, Tailwind) pour la plateforme SocialBoost,
conforme à la charte graphique (Poppins, palette Royal Blue / Midnight Navy, flat design).

## Démarrage

```bash
cp .env .env.local
# Renseigner NEXT_PUBLIC_API_URL (URL du backend Spring Boot)

npm install
npm run dev
```

L'application démarre sur http://localhost:3000.

## Structure

- `app/page.tsx` — landing page publique
- `app/login`, `app/register` — authentification
- `app/(app)/*` — application protégée (dashboard, services, orders, wallet, settings, admin)
- `components/ui/*` — primitives de style shadcn (button, card, input, tabs, badge...)
- `components/*` — composants métier (Navbar, ServiceCard, StatusBadge, PriceTag, PlatformIcon...)
- `lib/api.ts` — client API centralisé (gestion du JWT, erreurs)
- `lib/store.ts` — état d'authentification (Zustand, persisté)

## Notes

- Le dépôt de fonds (`/wallet`) appelle `/api/payment/deposit`, actuellement en mode simulation
  côté backend (voir le cahier des charges du backend, section Paiements).
- Les routes `/admin/*` sont protégées côté client (masquées si le rôle n'est pas ADMIN) ET
  doivent rester protégées côté API — ne jamais faire confiance uniquement au frontend.
