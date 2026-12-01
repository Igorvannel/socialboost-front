"use client";

import { useMemo, useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { PriceTag } from "@/components/price-tag";
import { PlatformIcon, platformLabel, PLATFORMS } from "@/components/platform-icon";
import { api, ApiError } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import type { OrderResult, OrderRules, SmmService } from "@/lib/types";
import {
    PackageSearch,
    Loader2,
    ShieldCheck,
    Clock,
    Info,
    PlayCircle,
    AlertCircle,
    CheckCircle2,
    Zap,
    Users,
    TrendingUp,
    Sparkles,
    Eye,
    MessageCircle,
    Share2,
    Crown,
    Star,
    Diamond,
} from "lucide-react";

// ============================================
// TYPES
// ============================================
type QualityLevel = "low" | "standard" | "high" | "premium";

const QUALITY_ICONS: Record<QualityLevel, React.ReactNode> = {
    low: <span className="text-gray-400">●</span>,
    standard: <Star className="h-4 w-4 text-blue-500" />,
    high: <Diamond className="h-4 w-4 text-amber-500" />,
    premium: <Crown className="h-4 w-4 text-purple-500" />,
};

const QUALITY_LABELS: Record<QualityLevel, string> = {
    low: "Basse qualité",
    standard: "Qualité moyenne",
    high: "Haute qualité",
    premium: "Premium",
};

const QUALITY_DESCRIPTIONS: Record<QualityLevel, string> = {
    low: "Qualité basse, garantie courte, prix économique",
    standard: "Qualité standard, garantie moyenne, bon rapport qualité/prix",
    high: "Haute qualité, garantie longue, meilleure rétention",
    premium: "Qualité premium, garantie maximale, rétention optimale",
};

const QUANTITY_PRESETS = [100, 250, 500, 1000, 2500, 5000];

// ============================================
// COMPOSANT PRINCIPAL
// ============================================
export default function ServicesPage() {
    const { data: services, isLoading } = useQuery({
        queryKey: ["services"],
        queryFn: () => api.get<SmmService[]>("/api/services"),
    });

    const [selectedPlatform, setSelectedPlatform] = useState<string>("");
    const [selectedCategory, setSelectedCategory] = useState<string>("");
    const [selectedQuality, setSelectedQuality] = useState<string>("");
    const [selectedService, setSelectedService] = useState<SmmService | null>(null);

    // ✅ Catégories disponibles
    const availableCategories = useMemo(() => {
        if (!services) return [];
        const categories = new Set<string>();
        const platformFiltered = selectedPlatform
            ? services.filter(s => s.platform === selectedPlatform)
            : services;
        platformFiltered.forEach(s => categories.add(s.category));
        return Array.from(categories);
    }, [services, selectedPlatform]);

    // ✅ Qualités disponibles avec leurs prix (UNIQUEMENT celles qui ont des services)
    const availableQualities = useMemo(() => {
        if (!services || !selectedCategory) return [];

        let filtered = services;
        if (selectedPlatform) {
            filtered = filtered.filter(s => s.platform === selectedPlatform);
        }
        filtered = filtered.filter(s => s.category === selectedCategory);

        // Grouper par qualité avec les prix
        const qualityMap = new Map<string, { minPrice: number; maxPrice: number; count: number }>();

        filtered.forEach(service => {
            const quality = service.quality;
            if (!qualityMap.has(quality)) {
                qualityMap.set(quality, { minPrice: Infinity, maxPrice: -Infinity, count: 0 });
            }
            const data = qualityMap.get(quality)!;
            data.minPrice = Math.min(data.minPrice, service.sellingPrice);
            data.maxPrice = Math.max(data.maxPrice, service.sellingPrice);
            data.count++;
        });

        // Convertir en tableau et filtrer les qualités sans services
        const result = Array.from(qualityMap.entries())
            .filter(([_, data]) => data.count > 0 && data.minPrice > 0 && data.minPrice !== Infinity)
            .map(([quality, data]) => ({
                quality,
                minPrice: data.minPrice,
                maxPrice: data.maxPrice,
                count: data.count,
            }));

        // Trier par ordre de qualité
        const order = { low: 0, standard: 1, high: 2, premium: 3 };
        return result.sort((a, b) =>
            (order[a.quality as QualityLevel] ?? 4) - (order[b.quality as QualityLevel] ?? 4)
        );
    }, [services, selectedPlatform, selectedCategory]);

    // ✅ Services disponibles pour la qualité sélectionnée
    const availableServices = useMemo(() => {
        if (!services) return [];
        let filtered = services;
        if (selectedPlatform) {
            filtered = filtered.filter(s => s.platform === selectedPlatform);
        }
        if (selectedCategory) {
            filtered = filtered.filter(s => s.category === selectedCategory);
        }
        if (selectedQuality) {
            filtered = filtered.filter(s => s.quality === selectedQuality);
        }
        return filtered;
    }, [services, selectedPlatform, selectedCategory, selectedQuality]);

    // ✅ Sélection automatique du premier service
    useEffect(() => {
        if (availableServices.length > 0) {
            setSelectedService(availableServices[0]);
        } else {
            setSelectedService(null);
        }
    }, [availableServices]);

    useEffect(() => {
        setSelectedCategory("");
        setSelectedQuality("");
        setSelectedService(null);
    }, [selectedPlatform]);

    useEffect(() => {
        setSelectedQuality("");
        setSelectedService(null);
    }, [selectedCategory]);

    // Services populaires
    const popularServices = useMemo(() => {
        if (!services) return [];
        return [...services]
            .sort((a, b) => a.sellingPrice - b.sellingPrice)
            .slice(0, 6);
    }, [services]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-semibold text-brand-navy">Services</h1>
                <p className="text-sm text-brand-gray">
                    Sélectionnez une plateforme, une catégorie et une qualité pour commander.
                </p>
            </div>

            {/* Services populaires */}
            {!selectedPlatform && popularServices.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-amber-500" />
                        <h2 className="text-sm font-medium text-brand-navy">Services populaires</h2>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
                        {popularServices.map((service) => (
                            <button
                                key={service.id}
                                onClick={() => {
                                    setSelectedPlatform(service.platform);
                                    setSelectedCategory(service.category);
                                    setSelectedQuality(service.quality);
                                    setSelectedService(service);
                                }}
                                className="group relative rounded-lg border border-brand-gray-light bg-white p-3 text-left transition-all hover:border-brand-blue hover:shadow-md"
                            >
                                <div className="flex items-center gap-2">
                                    <PlatformIcon platform={service.platform} className="h-4 w-4" />
                                    <span className="text-xs font-medium text-brand-navy line-clamp-1">
                                        {service.name}
                                    </span>
                                </div>
                                <PriceTag
                                    amount={service.sellingPrice}
                                    className="mt-1 text-xs font-bold text-brand-blue"
                                />
                                <span className="absolute -top-1 -right-1">
                                    <Sparkles className="h-3 w-3 text-amber-400" />
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Plateformes */}
            <div className="flex flex-wrap items-center gap-2">
                {PLATFORMS.map((p) => {
                    const isSelected = selectedPlatform === p;
                    return (
                        <button
                            key={p}
                            onClick={() => setSelectedPlatform(p)}
                            className={`
                                flex items-center gap-2 rounded-full border-2 px-4 py-2 transition-all
                                ${isSelected
                                ? "border-brand-blue bg-brand-blue/10 text-brand-blue shadow-sm"
                                : "border-gray-200 bg-white text-brand-gray hover:border-brand-gray hover:text-brand-navy"
                            }
                            `}
                        >
                            <PlatformIcon
                                platform={p}
                                className={`h-4 w-4 ${isSelected ? "text-brand-blue" : "text-current"}`}
                            />
                            <span className={`text-sm font-medium ${isSelected ? "text-brand-blue" : "text-current"}`}>
                                {platformLabel(p)}
                            </span>
                            {isSelected && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedPlatform("");
                                    }}
                                    className="ml-1 text-brand-blue/50 hover:text-red-500 text-lg leading-none"
                                >
                                    ×
                                </button>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Configuration */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <PackageSearch className="h-5 w-5 text-brand-blue" />
                                Configurer votre commande
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-4">
                            {/* 1. Catégorie de service */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-brand-gray">
                                    1. Catégorie de service
                                </Label>
                                <Select
                                    value={selectedCategory}
                                    onValueChange={setSelectedCategory}
                                    disabled={!selectedPlatform}
                                >
                                    <SelectTrigger
                                        className={`
                                            w-full rounded-lg border-2 px-4 py-2.5 text-sm font-medium transition-all
                                            bg-white text-brand-navy
                                            ${selectedCategory ? "border-brand-blue" : "border-gray-200"}
                                            hover:border-brand-blue
                                            focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20
                                            disabled:opacity-50 disabled:cursor-not-allowed
                                        `}
                                    >
                                        <SelectValue placeholder="Choisissez une catégorie" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white border-2 border-gray-200 shadow-xl rounded-lg overflow-hidden">
                                        {availableCategories.length === 0 ? (
                                            <SelectItem value="empty" disabled>
                                                Aucune catégorie disponible
                                            </SelectItem>
                                        ) : (
                                            availableCategories.map((category) => (
                                                <SelectItem
                                                    key={category}
                                                    value={category}
                                                    className="px-4 py-2.5 hover:bg-brand-blue/10 focus:bg-brand-blue/10 cursor-pointer transition-colors"
                                                >
                                                    <span className="font-medium text-brand-navy capitalize">
                                                        {category}
                                                    </span>
                                                </SelectItem>
                                            ))
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* 2. Qualité du service - UNIQUEMENT CELLES AVEC DES SERVICES */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-brand-gray">
                                    2. Qualité du service
                                </Label>
                                <Select
                                    value={selectedQuality}
                                    onValueChange={setSelectedQuality}
                                    disabled={!selectedCategory}
                                >
                                    <SelectTrigger
                                        className={`
                                            w-full rounded-lg border-2 px-4 py-2.5 text-sm font-medium transition-all
                                            bg-white text-brand-navy
                                            ${selectedQuality ? "border-brand-blue" : "border-gray-200"}
                                            hover:border-brand-blue
                                            focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20
                                            disabled:opacity-50 disabled:cursor-not-allowed
                                        `}
                                    >
                                        <SelectValue placeholder="Choisissez une qualité" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white border-2 border-gray-200 shadow-xl rounded-lg overflow-hidden">
                                        {availableQualities.length === 0 ? (
                                            <SelectItem value="empty" disabled>
                                                Aucune qualité disponible
                                            </SelectItem>
                                        ) : (
                                            availableQualities.map(({ quality, minPrice, maxPrice, count }) => {
                                                const q = quality as QualityLevel;
                                                const icon = QUALITY_ICONS[q] || null;
                                                const label = QUALITY_LABELS[q] || quality;
                                                const description = QUALITY_DESCRIPTIONS[q] || "";

                                                return (
                                                    <SelectItem
                                                        key={quality}
                                                        value={quality}
                                                        className="px-4 py-2.5 hover:bg-brand-blue/10 focus:bg-brand-blue/10 cursor-pointer transition-colors"
                                                    >
                                                        <div className="flex items-center justify-between w-full gap-4">
                                                            <div className="flex items-center gap-3">
                                                                <span className="text-lg">{icon}</span>
                                                                <div>
                                                                    <span className="font-medium text-brand-navy capitalize">
                                                                        {label}
                                                                    </span>
                                                                    <p className="text-xs text-brand-gray">{description}</p>
                                                                </div>
                                                            </div>
                                                            <div className="text-right shrink-0">
                                                                <PriceTag
                                                                    amount={minPrice}
                                                                    className="text-sm font-bold text-brand-blue"
                                                                />
                                                                {minPrice !== maxPrice && (
                                                                    <span className="text-xs text-brand-gray ml-1">
                                                                        - {maxPrice}
                                                                    </span>
                                                                )}
                                                                <span className="text-xs text-brand-gray block">
                                                                    / 1k ({count} services)
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </SelectItem>
                                                );
                                            })
                                        )}
                                    </SelectContent>
                                </Select>
                                {selectedQuality && (
                                    <p className="text-xs text-brand-gray mt-1 flex items-center gap-2">
                                        <span>{QUALITY_ICONS[selectedQuality as QualityLevel]}</span>
                                        <span>{QUALITY_DESCRIPTIONS[selectedQuality as QualityLevel]}</span>
                                    </p>
                                )}
                            </div>

                            {/* 3. Service disponible */}
                            {selectedService && (
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium text-brand-gray">
                                        3. Service sélectionné
                                    </Label>
                                    <div className="rounded-lg border-2 border-brand-blue/20 bg-brand-blue/5 p-4 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 className="h-4 w-4 text-brand-green-dark" />
                                                <span className="font-medium text-brand-navy">{selectedService.name}</span>
                                            </div>
                                            <span className="text-xs px-2 py-1 rounded-full bg-brand-blue/10 text-brand-blue capitalize">
                                                {selectedService.quality}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-sm text-brand-gray">
                                            <span>Min: {selectedService.minOrder}</span>
                                            <span>Max: {selectedService.maxOrder}</span>
                                            <span>Unité: {selectedService.unit}</span>
                                            <span>Prix: {selectedService.sellingPrice} FCFA / {selectedService.unit}</span>
                                        </div>
                                        {selectedService.guarantee && selectedService.guarantee !== "no_refill" && (
                                            <div className="flex items-center gap-1 text-xs text-green-600">
                                                <ShieldCheck className="h-3 w-3" />
                                                Garantie: {selectedService.guarantee.replace(/_/g, ' ')}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Formulaire de commande */}
                <div className="lg:sticky lg:top-24 lg:h-fit">
                    <OrderForm
                        service={selectedService}
                        selectedPlatform={selectedPlatform}
                    />
                </div>
            </div>
        </div>
    );
}

// ============================================
// FORMULAIRE DE COMMANDE
// ============================================
function OrderForm({
                       service,
                       selectedPlatform,
                   }: {
    service: SmmService | null;
    selectedPlatform: string;
}) {
    const [link, setLink] = useState("");
    const [quantity, setQuantity] = useState<number>(1000);
    const [reviewing, setReviewing] = useState(false);
    const queryClient = useQueryClient();
    const { data: rules } = useQuery({
        queryKey: ["orders", "rules"],
        queryFn: () => api.get<OrderRules>("/api/services/rules"),
        staleTime: 10 * 60_000,
    });

    // Any change sends the customer back to the form: the recap must show exactly what will be paid.
    useEffect(() => setReviewing(false), [service?.id, link, quantity]);
    const updateBalance = useAuthStore((s) => s.updateBalance);
    const profile = useAuthStore((s) => s.profile);

    // Same rule as the server: selling price is per 1000 units, rounded up to the franc.
    const estimatedCost = useMemo(() => {
        if (!service || !quantity) return 0;
        return Math.ceil((service.sellingPrice * quantity) / 1000);
    }, [service, quantity]);

    const pricePerUnit = useMemo(() => (service ? service.sellingPrice.toLocaleString("fr-FR") : "0"), [service]);

    const quality = service?.quality as QualityLevel;
    const qualityIcon = quality ? QUALITY_ICONS[quality] : null;
    const qualityLabel = quality ? QUALITY_LABELS[quality] : "Standard";

    const mutation = useMutation({
        mutationFn: () => {
            if (!service) throw new Error("Aucun service sélectionné");
            return api.post<OrderResult>("/api/orders", {
                service: service.id,
                link: link.trim(),
                quantity,
            });
        },
        onSuccess: (r) => {
            toast.success(
                r.status === "queued"
                    ? `Commande ${r.orderNumber} reçue : elle démarre très bientôt.`
                    : `Commande ${r.orderNumber} lancée ! 🎉`,
            );
            setLink("");
            setQuantity(service?.minOrder && service.minOrder > 1000 ? service.minOrder : 1000);
            setReviewing(false);
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            updateBalance(r.balance);
        },
        onError: (err) => {
            toast.error(err instanceof ApiError ? err.message : "Impossible de passer la commande.");
        },
    });

    if (!service) {
        return (
            <Card>
                <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                    <PackageSearch className="mb-4 h-12 w-12 text-brand-gray/30" />
                    <p className="font-medium text-brand-navy">Sélectionnez un service</p>
                    <p className="text-sm text-brand-gray">
                        Choisissez une plateforme, une catégorie et une qualité.
                    </p>
                </CardContent>
            </Card>
        );
    }

    const invalidQuantity = quantity > 0 && (quantity < service.minOrder || quantity > service.maxOrder);
    const insufficientBalance = !!profile && estimatedCost > profile.balance;
    const belowMinimum = !!rules && quantity > 0 && !invalidQuantity && estimatedCost < rules.minOrderXaf;
    const canReview = !!link.trim() && !!quantity && !invalidQuantity && !insufficientBalance && !belowMinimum;

    return (
        <Card>
            <CardContent className="space-y-6 pt-6">
                {/* Service */}
                <div>
                    <p className="text-sm font-medium text-brand-gray">Service</p>
                    <p className="text-base font-semibold text-brand-navy">{service.name}</p>
                </div>

                {/* Qualité du service */}
                <div>
                    <p className="text-sm font-medium text-brand-gray">Qualité du service</p>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-lg">{qualityIcon}</span>
                        <span className="font-medium text-brand-navy capitalize">{qualityLabel}</span>
                    </div>
                </div>

                {/* Lien */}
                <div>
                    <p className="text-sm font-medium text-brand-gray">Lien vers la page</p>
                    <Input
                        placeholder={LINK_PLACEHOLDERS[service.platform] ?? "https://…"}
                        value={link}
                        onChange={(e) => setLink(e.target.value)}
                        className="mt-1 bg-white border-2 border-gray-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                    />
                </div>

                {/* Quantité */}
                <div>
                    <p className="text-sm font-medium text-brand-gray">Quantité</p>
                    <div className="flex items-center gap-3 mt-1">
                        <Input
                            type="number"
                            min={service.minOrder}
                            max={service.maxOrder}
                            value={quantity || ""}
                            onChange={(e) => setQuantity(Number(e.target.value) || 0)}
                            className="flex-1 bg-white border-2 border-gray-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-center text-lg font-medium"
                        />
                        <span className="text-sm font-medium text-brand-gray">{service.unit}</span>
                    </div>
                    <p className="text-xs text-brand-gray mt-1">
                        Minimum {service.minOrder}, maximum {service.maxOrder.toLocaleString("fr-FR")}
                    </p>
                    {invalidQuantity && (
                        <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            Quantité invalide
                        </p>
                    )}
                    {insufficientBalance && (
                        <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            Solde insuffisant : rechargez votre compte
                        </p>
                    )}
                    {belowMinimum && rules && (
                        <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            Montant minimum : {rules.minOrderXaf} FCFA. Augmentez la quantité.
                        </p>
                    )}
                </div>

                {/* Prix total */}
                <div className="border-t border-gray-200 pt-4">
                    <div className="flex items-end justify-between">
                        <p className="text-sm font-medium text-brand-gray">Prix total</p>
                        <div className="text-right">
                            <p className="text-xl font-bold text-brand-navy">
                                {estimatedCost.toLocaleString("fr-FR")} FCFA
                            </p>
                            <p className="text-xs text-brand-gray">
                                {pricePerUnit} FCFA les 1 000
                            </p>
                        </div>
                    </div>
                </div>

                {/* Délai de livraison */}
                <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between text-sm">
                        <span className="text-brand-gray">Délai de livraison</span>
                        <span className="font-medium text-brand-navy">
                         {(service as any).speed || (service as any).deliveryTime || "18 Heures"}
                        </span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                        <span className="text-brand-gray">Garantie</span>
                        <span className="font-medium text-green-600">
                            {guaranteeLabel(service.guarantee)}
                        </span>
                    </div>
                </div>

                {/* Récapitulatif puis confirmation : rien n'est débité avant "Confirmer" */}
                {reviewing ? (
                    <div className="space-y-3 rounded-xl border-2 border-brand-blue/30 bg-brand-blue/5 p-4">
                        <p className="text-sm font-semibold text-brand-navy">Vérifiez votre commande</p>
                        <dl className="space-y-1.5 text-sm">
                            <RecapRow label="Service" value={service.name} />
                            <RecapRow label="Lien" value={link.trim()} mono />
                            <RecapRow label="Quantité" value={quantity.toLocaleString("fr-FR")} />
                            <RecapRow label="Total" value={`${estimatedCost.toLocaleString("fr-FR")} FCFA`} strong />
                            {profile && (
                                <RecapRow
                                    label="Solde après"
                                    value={`${Math.max(0, profile.balance - estimatedCost).toLocaleString("fr-FR")} FCFA`}
                                />
                            )}
                        </dl>
                        <p className="text-xs text-brand-gray">
                            Le profil ou la publication doit être public. Une commande sur un mauvais lien ne peut pas être remboursée.
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            <Button variant="outline" onClick={() => setReviewing(false)} disabled={mutation.isPending}>
                                Modifier
                            </Button>
                            <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
                                {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirmer et payer"}
                            </Button>
                        </div>
                    </div>
                ) : (
                    <Button
                        className="w-full bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold py-6 text-base"
                        disabled={!canReview}
                        onClick={() => setReviewing(true)}
                    >
                        Vérifier ma commande
                    </Button>
                )}

                {/* Informations importantes */}
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                    <p className="text-xs font-medium text-amber-800">Informations importantes</p>
                    <ul className="mt-1 space-y-0.5 text-xs text-amber-700/80">
                        <li>• En cas de mise à jour, votre commande peut prendre plus de temps.</li>
                        <li>• Vérifiez que votre page/profil est public.</li>
                        <li>• La qualité est déterminée par le service sélectionné.</li>
                    </ul>
                </div>

                {/* Vidéo guide */}
                <a
                    href="#"
                    className="flex items-center justify-center gap-2 text-sm font-medium text-brand-blue hover:underline"
                >
                    <PlayCircle className="h-4 w-4" />
                    Vous ne savez pas comment utiliser ce service ? Regardez notre vidéo guide
                </a>
            </CardContent>
        </Card>
    );
}

const LINK_PLACEHOLDERS: Record<string, string> = {
    instagram: "https://www.instagram.com/p/… ou /votre_compte",
    tiktok: "https://www.tiktok.com/@compte/video/…",
    facebook: "https://www.facebook.com/votre.page",
    youtube: "https://www.youtube.com/watch?v=…",
    telegram: "https://t.me/votre_canal",
    twitter: "https://x.com/compte/status/…",
};

function guaranteeLabel(g?: string | null) {
    if (!g || g === "no_refill") return "Sans garantie";
    if (g.startsWith("lifetime")) return "Garantie à vie";
    const days = g.match(/^(\d+)_days/);
    return days ? `Garantie ${days[1]} jours` : g.replace(/_/g, " ");
}

function RecapRow({ label, value, strong, mono }: { label: string; value: string; strong?: boolean; mono?: boolean }) {
    return (
        <div className="flex justify-between gap-4">
            <dt className="shrink-0 text-brand-gray">{label}</dt>
            <dd className={`min-w-0 break-all text-right text-brand-navy ${strong ? "font-bold" : ""} ${mono ? "font-mono text-xs" : ""}`}>
                {value}
            </dd>
        </div>
    );
}
