import type { OrderStatus, Platform, ServiceCategory, SmmService } from "@/lib/types";

/** Everything the customer reads about a service, in plain French (the API stores technical codes). */

const CATEGORY: Record<ServiceCategory, string> = {
  followers: "Abonnés",
  likes: "Likes",
  views: "Vues",
  comments: "Commentaires",
  shares: "Partages",
  saves: "Enregistrements",
  reactions: "Réactions",
};

export const CATEGORY_ORDER: ServiceCategory[] = ["followers", "likes", "views", "comments", "shares", "saves", "reactions"];

export function categoryLabel(category: string, platform?: string) {
  if (category === "followers" && platform === "telegram") return "Membres";
  return CATEGORY[category as ServiceCategory] ?? category;
}

export const QUALITY_LABEL: Record<string, string> = {
  low: "Économique",
  standard: "Standard",
  high: "Premium",
};

export function guaranteeLabel(g?: string | null) {
  if (!g || g === "no_refill") return null;
  if (g.startsWith("lifetime")) return "Garantie à vie";
  const days = g.match(/^(\d+)_days?/);
  return days ? `Garantie ${days[1]} jours` : null;
}

export function speedLabel(speed?: string | null) {
  const s = (speed ?? "").trim().toLowerCase();
  if (!s) return null;
  if (s === "fast" || s === "instant") return "Démarrage rapide";
  if (s === "gradual" || s === "slow" || s === "drip") return "Livraison progressive";
  return speed ?? null;
}

/** Same rule as the server: selling price is per 1 000 units, rounded up to the franc. */
export function orderPrice(service: Pick<SmmService, "sellingPrice">, quantity: number) {
  if (!quantity || quantity <= 0) return 0;
  return Math.ceil((service.sellingPrice * quantity) / 1000);
}

const PROFILE_CATEGORIES = new Set(["followers"]);

const LINK_HELP: Record<Platform, { profile: string; post: string; profileHint: string; postHint: string }> = {
  instagram: {
    profile: "https://www.instagram.com/votre_compte",
    post: "https://www.instagram.com/p/…",
    profileHint: "Le lien de votre profil Instagram. Le compte doit être public.",
    postHint: "Le lien de la publication ou du Reel (⋯ › Copier le lien). Le compte doit être public.",
  },
  tiktok: {
    profile: "https://www.tiktok.com/@votre_compte",
    post: "https://www.tiktok.com/@compte/video/…",
    profileHint: "Le lien de votre profil TikTok. Le compte doit être public.",
    postHint: "Le lien de la vidéo (Partager › Copier le lien). Le compte doit être public.",
  },
  facebook: {
    profile: "https://www.facebook.com/votre.page",
    post: "https://www.facebook.com/…/posts/…",
    profileHint: "Le lien de votre page ou de votre profil Facebook public.",
    postHint: "Le lien de la publication ou de la vidéo (Partager › Copier le lien).",
  },
  youtube: {
    profile: "https://www.youtube.com/@votre_chaine",
    post: "https://www.youtube.com/watch?v=…",
    profileHint: "Le lien de votre chaîne YouTube.",
    postHint: "Le lien de la vidéo ou du Short (Partager › Copier le lien).",
  },
  telegram: {
    profile: "https://t.me/votre_canal",
    post: "https://t.me/votre_canal/123",
    profileHint: "Le lien de votre canal ou groupe public (t.me/…).",
    postHint: "Le lien du message dans votre canal public (clic droit › Copier le lien).",
  },
  twitter: {
    profile: "https://x.com/votre_compte",
    post: "https://x.com/compte/status/…",
    profileHint: "Le lien de votre profil X (Twitter). Le compte doit être public.",
    postHint: "Le lien du post (Partager › Copier le lien).",
  },
};

export function linkHelp(platform: Platform, category: string) {
  const h = LINK_HELP[platform];
  const profile = PROFILE_CATEGORIES.has(category);
  return { placeholder: profile ? h.profile : h.post, hint: profile ? h.profileHint : h.postHint };
}

const DOMAINS: Record<Platform, string[]> = {
  instagram: ["instagram.com", "instagr.am"],
  tiktok: ["tiktok.com"],
  facebook: ["facebook.com", "fb.com", "fb.watch"],
  youtube: ["youtube.com", "youtu.be"],
  telegram: ["t.me", "telegram.me", "telegram.org"],
  twitter: ["twitter.com", "x.com"],
};

const PLATFORM_NAME: Record<Platform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
  youtube: "YouTube",
  telegram: "Telegram",
  twitter: "X (Twitter)",
};

/** Mirrors OrderService.validateLink on the server, so the customer sees the problem before paying. */
export function checkLink(raw: string, platform: Platform): string | null {
  const link = raw.trim();
  if (!link) return "Collez le lien de votre profil ou de votre publication";
  if (link.length > 500 || /\s/.test(link)) return "Ce lien n'est pas valide : copiez-le à nouveau depuis l'application";
  if (/^https?:\/\//i.test(link)) {
    let host = "";
    try {
      host = new URL(link).hostname.toLowerCase();
    } catch {
      return "Ce lien n'est pas valide : copiez-le à nouveau depuis l'application";
    }
    if (!DOMAINS[platform].some((d) => host === d || host.endsWith("." + d))) {
      return `Ce n'est pas un lien ${PLATFORM_NAME[platform]}. Une commande sur un mauvais lien est perdue.`;
    }
    return null;
  }
  return "Collez le lien complet, qui commence par https://";
}

export const STATUS_INFO: Record<OrderStatus, { label: string; help: string; open: boolean }> = {
  queued: { label: "En préparation", help: "Votre commande est payée et part chez notre partenaire dans quelques minutes.", open: true },
  pending: { label: "En attente", help: "Votre commande est reçue, la livraison va démarrer.", open: true },
  in_progress: { label: "En cours", help: "La livraison est en cours.", open: true },
  completed: { label: "Terminée", help: "Votre commande a été livrée.", open: false },
  partial: { label: "Partielle", help: "Une partie n'a pas pu être livrée : la différence a été remboursée sur votre solde.", open: false },
  canceled: { label: "Annulée", help: "Cette commande a été annulée et remboursée sur votre solde.", open: false },
};

export function isOpenStatus(status: OrderStatus) {
  return STATUS_INFO[status]?.open ?? true;
}
