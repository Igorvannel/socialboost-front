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

- Recharge du solde : SmartPay Checkout (MTN Mobile Money, Orange Money, compte SmartPay), paramétré dans Admin › Paiements.
  Le retour de paiement arrive sur `/wallet/return?ref=…`.
- Parcours client : `/services` (commande, lien vérifié avant paiement, recharge du montant manquant avec reprise de la
  commande), `/orders` (suivi, détail, actualisation du statut), `/wallet` (recharge, historique), `/settings` (nom, mot de passe).
- Les tarifs de la page d'accueil viennent de `GET /api/services` (public, prix de vente uniquement).
- Les routes `/admin/*` sont protégées côté client (masquées si le rôle n'est pas ADMIN) ET
  doivent rester protégées côté API — ne jamais faire confiance uniquement au frontend.
