"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** A load failed: say it plainly and offer to try again. The raw API message is never shown here. */
export function ErrorState({ message, onRetry, compact }: { message: string; onRetry?: () => void; compact?: boolean }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 px-6 text-center", compact ? "py-10" : "min-h-[320px] py-14")} role="alert">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
        <AlertCircle className="h-6 w-6 text-red-600" aria-hidden />
      </span>
      <p className="text-sm font-semibold text-brand-navy">Oups, un problème de chargement</p>
      <p className="max-w-sm text-sm text-brand-gray">{message} Vérifiez votre connexion internet.</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-1">
          <RefreshCw className="h-4 w-4" /> Réessayer
        </Button>
      )}
    </div>
  );
}
