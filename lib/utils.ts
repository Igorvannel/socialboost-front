import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const fcfa = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XAF", maximumFractionDigits: 0 });
const integer = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 12500 -> "12 500 FCFA". Accepts the API's string amounts ("12500.00"). */
export function formatFCFA(amount: number | string | null | undefined) {
  return fcfa.format(Number(amount) || 0);
}

/** 12500 -> "12 500". */
export function formatNumber(value: number | string | null | undefined) {
  return integer.format(Number(value) || 0);
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatDay(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

/** "à l'instant", "il y a 5 min", "il y a 3 h", then the date. */
export function formatRelative(iso: string | null | undefined) {
  if (!iso) return "—";
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "à l'instant";
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  return formatDate(iso);
}

export function firstName(fullName: string | null | undefined, fallback = "") {
  const first = (fullName ?? "").trim().split(/\s+/)[0];
  return first || fallback;
}

export function initials(fullName: string | null | undefined, username: string | null | undefined) {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return (parts[0] ?? username ?? "SB").slice(0, 2).toUpperCase();
}
