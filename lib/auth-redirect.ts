/**
 * Où renvoyer le visiteur après connexion / inscription.
 * Seuls les chemins internes sont acceptés (pas de "//site.com" ni d'URL absolue : pas de redirection ouverte).
 */
export function safeNext(raw: string | null | undefined, fallback = "/dashboard"): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  if (raw.startsWith("/login") || raw.startsWith("/register")) return fallback;
  return raw;
}

/** Lecture côté client des paramètres d'URL (évite useSearchParams et son Suspense obligatoire au build). */
export function readQueryParam(name: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}

export function authHref(page: "/login" | "/register", params: { next?: string | null; id?: string | null }): string {
  const q = new URLSearchParams();
  if (params.next && params.next !== "/dashboard") q.set("next", params.next);
  if (params.id) q.set("id", params.id);
  const s = q.toString();
  return s ? `${page}?${s}` : page;
}
