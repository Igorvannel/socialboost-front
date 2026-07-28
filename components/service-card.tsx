"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/platform-icon";
import { PriceTag } from "@/components/price-tag";
import { ShieldCheck, Sparkles, TrendingUp, Clock, Users } from "lucide-react";
import type { SmmService } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  service: SmmService;
  selected?: boolean;
  onSelect?: (service: SmmService) => void;
  showPopularBadge?: boolean;
  showNumericId?: boolean;
}

export function ServiceCard({
                              service,
                              selected,
                              onSelect,
                              showPopularBadge = false,
                              showNumericId = false,
                            }: ServiceCardProps) {
  // Extraire l'ID numérique pour l'affichage
  const numericId = service.id; // Déjà un nombre dans votre type

  // Déterminer si le service est populaire (basé sur le prix ou d'autres critères)
  const isPopular = showPopularBadge || service.sellingPrice < 500;

  return (
      <Card
          role="button"
          tabIndex={0}
          onClick={() => onSelect?.(service)}
          onKeyDown={(e) => e.key === "Enter" && onSelect?.(service)}
          className={cn(
              "cursor-pointer p-0 transition-all hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue group relative",
              selected && "ring-2 ring-brand-blue bg-brand-blue/5"
          )}
      >
        {/* Badge populaire - CORRIGÉ */}
        {isPopular && (
            <div className="absolute -top-1 -right-1 z-10">
              <Badge className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 bg-amber-500 text-white border-amber-500 hover:bg-amber-600">
                <Sparkles className="h-3 w-3" />
                Populaire
              </Badge>
            </div>
        )}

        <CardContent className="flex flex-col gap-3 p-5">
          {/* En-tête avec plateforme et garantie */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PlatformIcon platform={service.platform} className="h-5 w-5" />
              {showNumericId && (
                  <span className="text-xs text-brand-gray/50 font-mono">
                #{numericId}
              </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {service.quality === "high" && (
                  <Badge className="text-[10px] bg-amber-100 text-amber-800 border-amber-200">
                    Premium
                  </Badge>
              )}
              {service.guarantee && service.guarantee !== "no_refill" && (
                  <Badge className="flex items-center gap-1 text-[10px] bg-green-100 text-green-800 border-green-200">
                    <ShieldCheck className="h-3 w-3" />
                    {service.guarantee.replace(/_/g, ' ')}
                  </Badge>
              )}
            </div>
          </div>

          {/* Nom du service */}
          <p className="text-sm font-medium leading-snug text-brand-navy line-clamp-2 group-hover:text-brand-blue transition-colors">
            {service.name}
          </p>

          {/* Informations supplémentaires */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-brand-gray">
          <span className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {service.category}
          </span>
            <span className="w-px h-3 bg-brand-gray-light" />
            <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
              {(service as any).speed || "Rapide"}
          </span>
          </div>

          {/* Prix et quantité */}
          <div className="flex items-end justify-between mt-1 pt-2 border-t border-brand-gray-light/30">
            <div>
              <PriceTag amount={service.sellingPrice} className="text-base font-bold text-brand-navy" />
              <span className="ml-1 text-xs text-brand-gray">/ {service.unit}</span>
            </div>
            <div className="text-right">
            <span className="text-xs text-brand-gray">
              {service.minOrder}–{service.maxOrder}
            </span>
              <div className="text-[10px] text-brand-gray/50">
                ID: {numericId}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
  );
}