import { Instagram, Facebook, Youtube, Send, Twitter, Globe } from "lucide-react";
import type { Platform } from "@/lib/types";
import { cn } from "@/lib/utils";

const CONFIG: Record<Platform, { icon: React.ElementType; color: string; label: string }> = {
  instagram: { icon: Instagram, color: "#E1306C", label: "Instagram" },
  tiktok: { icon: TikTokGlyph as unknown as React.ElementType, color: "#0D1426", label: "TikTok" },
  facebook: { icon: Facebook, color: "#1877F2", label: "Facebook" },
  telegram: { icon: Send, color: "#26A5E4", label: "Telegram" },
  youtube: { icon: Youtube, color: "#FF0000", label: "YouTube" },
  twitter: { icon: Twitter, color: "#0D1426", label: "X (Twitter)" },
};

const FALLBACK = { icon: Globe, color: undefined as string | undefined, label: "Réseau social" };

function TikTokGlyph({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden>
      <path d="M16.6 5.82c-.9-.6-1.53-1.5-1.72-2.55h-2.5v13.1a2.6 2.6 0 1 1-1.85-2.49v-2.55A5.1 5.1 0 1 0 15 16.37V9.4a6.6 6.6 0 0 0 3.6 1.06V7.96c-.75 0-1.45-.24-2-.62Z" />
    </svg>
  );
}

export function PlatformIcon({
  platform,
  className,
  withColor = true,
}: {
  platform: Platform;
  className?: string;
  withColor?: boolean;
}) {
  const { icon: Icon, color } = CONFIG[platform] ?? FALLBACK;
  return <Icon className={cn("h-4 w-4", className)} style={withColor ? { color } : undefined} aria-hidden />;
}

export function platformLabel(platform: Platform) {
  return (CONFIG[platform] ?? FALLBACK).label;
}

export const PLATFORMS: Platform[] = ["instagram", "tiktok", "facebook", "telegram", "youtube", "twitter"];
