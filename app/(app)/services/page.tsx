"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  Minus,
  PackageSearch,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { PageHeader } from "@/components/page-header";
import { PlatformIcon, PLATFORMS, platformLabel } from "@/components/platform-icon";
import { api, ApiError } from "@/lib/api";
import { readQueryParam } from "@/lib/auth-redirect";
import {
  CATEGORY_ORDER,
  QUALITY_LABEL,
  categoryLabel,
  checkLink,
  guaranteeLabel,
  linkHelp,
  orderPrice,
  speedLabel,
} from "@/lib/catalog";
import { clearDraft, readDraft, saveDraft } from "@/lib/order-draft";
import { useAuthStore } from "@/lib/store";
import type { OrderResult, OrderRules, Platform, SmmService } from "@/lib/types";
import { cn, formatFCFA, formatNumber } from "@/lib/utils";

const QUANTITY_PRESETS = [100, 500, 1000, 2500, 5000, 10000, 25000];

export default function NewOrderPage() {
  const services = useQuery({ queryKey: ["services"], queryFn: () => api.get<SmmService[]>("/api/services"), staleTime: 5 * 60_000 });
  const rules = useQuery({ queryKey: ["orders", "rules"], queryFn: () => api.get<OrderRules>("/api/services/rules"), staleTime: 10 * 60_000 });

  const [platform, setPlatform] = useState<Platform>("instagram");
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [initial, setInitial] = useState<{ serviceId: string; link: string; quantity: number } | null>(null);
  // The link typed for one service is kept when the customer switches to another service of the same network.
  const lastLink = useRef<{ platform: Platform; link: string } | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const restored = useRef(false);

  const all = useMemo(() => services.data ?? [], [services.data]);
  const available = useMemo(() => new Set(all.map((s) => s.platform)), [all]);

  // Deep links (?platform=, ?service=&link=&quantity=) and the draft saved before a top-up.
  useEffect(() => {
    if (restored.current || all.length === 0) return;
    restored.current = true;
    const draft = readDraft();
    const serviceId = readQueryParam("service") ?? draft?.serviceId ?? null;
    const service = serviceId ? all.find((s) => s.id === serviceId) : undefined;
    if (service) {
      setPlatform(service.platform);
      setSelectedId(service.id);
      const fromQuery = readQueryParam("service") !== null;
      setInitial({
        serviceId: service.id,
        link: (fromQuery ? readQueryParam("link") : draft?.link) ?? "",
        quantity: Number(fromQuery ? readQueryParam("quantity") : draft?.quantity) || 0,
      });
      return;
    }
    const p = readQueryParam("platform") as Platform | null;
    if (p && PLATFORMS.includes(p)) setPlatform(p);
    else if (!available.has("instagram") && all[0]) setPlatform(all[0].platform);
  }, [all, available]);

  const searching = search.trim().length > 0;
  const categories = useMemo(() => {
    const set = new Set(all.filter((s) => s.platform === platform).map((s) => s.category));
    return CATEGORY_ORDER.filter((c) => set.has(c));
  }, [all, platform]);

  const visible = useMemo(() => {
    if (searching) {
      const words = normalize(search).split(/\s+/).filter(Boolean);
      return all.filter((s) => {
        const hay = normalize(`${s.name} ${platformLabel(s.platform)} ${categoryLabel(s.category, s.platform)}`);
        return words.every((w) => hay.includes(w));
      });
    }
    return all
      .filter((s) => s.platform === platform && (category === "all" || s.category === category))
      .sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) || a.sellingPrice - b.sellingPrice);
  }, [all, platform, category, search, searching]);

  const selected = all.find((s) => s.id === selectedId) ?? null;

  function choosePlatform(p: Platform) {
    setPlatform(p);
    setCategory("all");
    setSearch("");
  }

  function choose(s: SmmService) {
    setSelectedId(s.id);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nouvelle commande"
        description="Choisissez un service, collez votre lien, payez avec votre solde. Rien n'est débité avant votre confirmation."
      />

      {services.isError ? (
        <Card>
          <ErrorState message="Le catalogue n'a pas pu être chargé." onRetry={() => services.refetch()} />
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
          <div className="min-w-0 space-y-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-gray" aria-hidden />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher : abonnés TikTok, vues YouTube…"
                aria-label="Rechercher un service"
                className="pl-11"
              />
            </div>

            {!searching && (
              <>
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-sm font-semibold text-brand-navy">1. Réseau social</legend>
                  <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                    {PLATFORMS.filter((p) => available.has(p) || services.isLoading).map((p) => (
                      <Chip key={p} active={platform === p} onClick={() => choosePlatform(p)}>
                        <PlatformIcon platform={p} className="h-4 w-4" withColor={platform !== p} />
                        {platformLabel(p)}
                      </Chip>
                    ))}
                  </div>
                </fieldset>

                {categories.length > 1 && (
                  <fieldset className="min-w-0">
                    <legend className="mb-2 text-sm font-semibold text-brand-navy">2. Ce que vous voulez</legend>
                    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                      <Chip active={category === "all"} onClick={() => setCategory("all")} size="sm">Tout</Chip>
                      {categories.map((c) => (
                        <Chip key={c} active={category === c} onClick={() => setCategory(c)} size="sm">
                          {categoryLabel(c, platform)}
                        </Chip>
                      ))}
                    </div>
                  </fieldset>
                )}
              </>
            )}

            <section aria-labelledby="service-list">
              <h2 id="service-list" className="mb-2 text-sm font-semibold text-brand-navy">
                {searching ? `Résultats (${visible.length})` : `${categories.length > 1 ? 3 : 2}. Le service`}
              </h2>
              {services.isLoading ? (
                <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>
              ) : visible.length === 0 ? (
                <EmptyState
                  icon={PackageSearch}
                  title={searching ? "Aucun service ne correspond" : "Aucun service disponible ici pour le moment"}
                  description={searching ? "Essayez un autre mot, par exemple « abonnés » ou « vues »." : "Choisissez un autre réseau social."}
                  action={searching ? <Button size="sm" variant="outline" onClick={() => setSearch("")}>Effacer la recherche</Button> : undefined}
                />
              ) : (
                <div role="radiogroup" aria-label="Services" className="space-y-2">
                  {visible.map((s) => (
                    <ServiceOption key={s.id} service={s} selected={s.id === selectedId} showPlatform={searching} onSelect={() => choose(s)} />
                  ))}
                </div>
              )}
            </section>
          </div>

          <div ref={formRef} className="scroll-mt-20 lg:sticky lg:top-24">
            <OrderForm
              key={selected?.id ?? "none"}
              service={selected}
              rules={rules.data}
              initial={
                selected && initial?.serviceId === selected.id
                  ? initial
                  : selected && lastLink.current?.platform === selected.platform
                    ? { link: lastLink.current.link, quantity: 0 }
                    : null
              }
              onLinkChange={(l) => selected && (lastLink.current = { platform: selected.platform, link: l })}
              onReset={() => setSelectedId(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function normalize(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function Chip({ active, onClick, children, size }: { active: boolean; onClick: () => void; children: React.ReactNode; size?: "sm" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-full border font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2",
        size === "sm" ? "h-9 px-3.5 text-sm" : "h-11 px-4 text-sm",
        active ? "border-brand-blue bg-brand-blue text-white" : "border-brand-gray-light bg-white text-brand-navy hover:border-brand-blue/50"
      )}
    >
      {children}
    </button>
  );
}

function ServiceOption({ service: s, selected, showPlatform, onSelect }: { service: SmmService; selected: boolean; showPlatform: boolean; onSelect: () => void }) {
  const guarantee = guaranteeLabel(s.guarantee);
  const speed = speedLabel(s.speed);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border bg-white p-4 text-left shadow-card transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue",
        selected ? "border-brand-blue ring-1 ring-brand-blue" : "border-brand-gray-light/70 hover:border-brand-blue/40"
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
          selected ? "border-brand-blue bg-brand-blue text-white" : "border-brand-gray-light"
        )}
        aria-hidden
      >
        {selected && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-3">
          <span className="text-sm font-medium leading-snug text-brand-navy">
            {showPlatform && <PlatformIcon platform={s.platform} className="mr-1.5 inline h-4 w-4 align-[-3px]" />}
            {s.name}
          </span>
          <span className="shrink-0 text-right">
            <span className="block text-sm font-semibold tabular-nums text-brand-navy">{formatFCFA(s.sellingPrice)}</span>
            <span className="block text-[11px] text-brand-gray">les 1 000</span>
          </span>
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
          {s.quality === "high" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-blue/10 px-2 py-0.5 text-brand-blue">
              <Sparkles className="h-3 w-3" aria-hidden /> {QUALITY_LABEL.high}
            </span>
          )}
          {guarantee && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-green/10 px-2 py-0.5 text-brand-green-dark">
              <ShieldCheck className="h-3 w-3" aria-hidden /> {guarantee}
            </span>
          )}
          {speed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-offwhite px-2 py-0.5 text-brand-gray">
              <Clock className="h-3 w-3" aria-hidden /> {speed}
            </span>
          )}
          <span className="px-1 text-brand-gray">
            {formatNumber(s.minOrder)} à {formatNumber(s.maxOrder)}
          </span>
        </span>
      </span>
    </button>
  );
}

// ============================================
// FORMULAIRE
// ============================================

function OrderForm({
  service,
  rules,
  initial,
  onLinkChange,
  onReset,
}: {
  service: SmmService | null;
  rules?: OrderRules;
  initial: { link: string; quantity: number } | null;
  onLinkChange: (link: string) => void;
  onReset: () => void;
}) {
  const qc = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const updateBalance = useAuthStore((s) => s.updateBalance);

  const minQty = service ? effectiveMin(service, rules) : 0;
  const maxQty = service?.maxOrder ?? 0;
  const [link, setLink] = useState(initial?.link ?? "");
  const [quantity, setQuantity] = useState<number>(() => (service ? defaultQuantity(service, rules, initial?.quantity) : 0));
  const [linkTouched, setLinkTouched] = useState(!!initial?.link);
  const [reviewing, setReviewing] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<OrderResult | null>(null);

  // Rules arrive after the form when the page opens: lift the default quantity to the minimum amount.
  useEffect(() => {
    if (service && rules && !initial?.quantity) setQuantity((q) => Math.max(q, effectiveMin(service, rules)));
  }, [rules, service, initial?.quantity]);
  useEffect(() => {
    setReviewing(false);
    setServerError(null);
  }, [link, quantity]);

  const order = useMutation({
    mutationFn: () => api.post<OrderResult>("/api/orders", { service: service!.id, link: link.trim(), quantity }),
    onSuccess: (r) => {
      updateBalance(r.balance);
      clearDraft();
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
      setDone(r);
      toast.success(`Commande ${r.orderNumber} enregistrée`);
    },
    onError: (e) => {
      const msg = e instanceof ApiError && e.status < 500 ? e.message : "La commande n'a pas pu être passée. Votre solde n'a pas été débité. Réessayez dans un instant.";
      setServerError(msg);
      setReviewing(false);
      if (e instanceof ApiError && /solde/i.test(e.message)) qc.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  if (done) return <OrderSuccess result={done} onAgain={() => { setDone(null); onReset(); }} />;

  if (!service) {
    return (
      <Card className="hidden lg:block">
        <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-blue/10">
            <PackageSearch className="h-6 w-6 text-brand-blue" aria-hidden />
          </span>
          <p className="font-semibold text-brand-navy">Choisissez un service</p>
          <p className="text-sm text-brand-gray">Le prix, le lien à fournir et le délai s&apos;afficheront ici.</p>
        </CardContent>
      </Card>
    );
  }

  const help = linkHelp(service.platform, service.category);
  const linkError = checkLink(link, service.platform);
  const showLinkError = linkTouched && !!linkError;
  const price = orderPrice(service, quantity);
  const qtyError =
    !quantity ? "Indiquez une quantité" :
    quantity < minQty ? `Minimum ${formatNumber(minQty)}${minQty > service.minOrder && rules ? ` (commande minimum ${formatFCFA(rules.minOrderXaf)})` : ""}` :
    quantity > maxQty ? `Maximum ${formatNumber(maxQty)}` : null;
  const balance = profile?.balance ?? 0;
  const missing = Math.max(0, price - balance);
  const canReview = !linkError && !qtyError && missing === 0;
  const presets = QUANTITY_PRESETS.filter((p) => p >= minQty && p <= maxQty).slice(0, 5);
  const step = quantity >= 10000 ? 1000 : quantity >= 1000 ? 100 : 10;


  return (
    <Card>
      <CardContent className="space-y-5 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-offwhite">
            <PlatformIcon platform={service.platform} className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-brand-gray">{platformLabel(service.platform)} · {categoryLabel(service.category, service.platform)}</p>
            <p className="font-semibold leading-snug text-brand-navy">{service.name}</p>
          </div>
          <button type="button" onClick={onReset} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-brand-gray hover:bg-brand-offwhite hover:text-brand-navy lg:hidden" aria-label="Changer de service">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="order-link">{service.category === "followers" ? "Lien de votre profil" : "Lien de la publication"}</Label>
          <Input
            id="order-link"
            type="url"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={help.placeholder}
            value={link}
            onChange={(e) => {
              setLink(e.target.value);
              onLinkChange(e.target.value);
              // A pasted full link is checked right away; a link being typed only when leaving the field.
              if (/^https?:\/\/[^/\s]+\.[a-z]{2,}\/\S+/i.test(e.target.value.trim())) setLinkTouched(true);
            }}
            onBlur={() => setLinkTouched(true)}
            aria-invalid={showLinkError}
            aria-describedby="order-link-help"
            className={showLinkError ? "border-red-300 focus-visible:ring-red-500" : undefined}
          />
          <p id="order-link-help" className={cn("flex items-start gap-1.5 text-xs", showLinkError ? "text-red-600" : "text-brand-gray")} role={showLinkError ? "alert" : undefined}>
            {showLinkError ? <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden /> : <Info className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />}
            {showLinkError ? linkError : help.hint}
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="order-qty">Quantité</Label>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="icon" className="h-11 w-11 shrink-0" aria-label="Diminuer" onClick={() => setQuantity((q) => Math.max(minQty, q - step))} disabled={quantity <= minQty}>
              <Minus className="h-4 w-4" />
            </Button>
            <Input
              id="order-qty"
              type="number"
              inputMode="numeric"
              min={minQty}
              max={maxQty}
              value={quantity || ""}
              onChange={(e) => setQuantity(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
              aria-invalid={!!qtyError}
              aria-describedby="order-qty-help"
              className="text-center text-base font-semibold tabular-nums"
            />
            <Button type="button" variant="outline" size="icon" className="h-11 w-11 shrink-0" aria-label="Augmenter" onClick={() => setQuantity((q) => Math.min(maxQty, Math.max(minQty, q + step)))} disabled={quantity >= maxQty}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {presets.length > 1 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setQuantity(p)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors",
                    quantity === p ? "border-brand-blue bg-brand-blue/10 text-brand-blue" : "border-brand-gray-light text-brand-gray hover:text-brand-navy"
                  )}
                >
                  {formatNumber(p)}
                </button>
              ))}
            </div>
          )}
          <p id="order-qty-help" className={cn("text-xs", qtyError && quantity ? "text-red-600" : "text-brand-gray")}>
            {qtyError && quantity ? qtyError : `De ${formatNumber(minQty)} à ${formatNumber(maxQty)}`}
          </p>
        </div>

        <div className="space-y-2 rounded-xl bg-brand-offwhite p-4">
          <div className="flex items-end justify-between gap-3">
            <span className="text-sm text-brand-gray">Total à payer</span>
            <span className="text-2xl font-semibold tabular-nums text-brand-navy" aria-live="polite">{formatFCFA(qtyError ? 0 : price)}</span>
          </div>
          <div className="flex justify-between text-xs text-brand-gray">
            <span>{formatFCFA(service.sellingPrice)} les 1 000</span>
            <span>
              Solde : <span className="font-medium text-brand-navy">{formatFCFA(balance)}</span>
            </span>
          </div>
          {(guaranteeLabel(service.guarantee) || speedLabel(service.speed)) && (
            <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-brand-gray-light pt-2 text-xs text-brand-gray">
              {speedLabel(service.speed) && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{speedLabel(service.speed)}</span>}
              {guaranteeLabel(service.guarantee) && <span className="flex items-center gap-1 text-brand-green-dark"><ShieldCheck className="h-3.5 w-3.5" aria-hidden />{guaranteeLabel(service.guarantee)}</span>}
            </div>
          )}
        </div>

        {!qtyError && missing > 0 && (
          <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4" role="status">
            <p className="text-sm text-amber-900">
              Il vous manque <strong className="tabular-nums">{formatFCFA(missing)}</strong> pour cette commande. Rechargez votre solde,
              votre commande sera gardée.
            </p>
            <Button asChild className="w-full">
              <Link
                href={`/wallet?amount=${Math.ceil(missing / 100) * 100}`}
                onClick={() => saveDraft({ serviceId: service.id, link: link.trim(), quantity })}
              >
                <Wallet className="h-4 w-4" /> Recharger mon solde
              </Link>
            </Button>
          </div>
        )}

        {serverError && (
          <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>{serverError}</span>
          </div>
        )}

        {reviewing ? (
          <div className="space-y-3 rounded-xl border-2 border-brand-blue/30 bg-brand-blue/5 p-4">
            <p className="text-sm font-semibold text-brand-navy">Vérifiez avant de payer</p>
            <dl className="space-y-1.5 text-sm">
              <RecapRow label="Service" value={service.name} />
              <RecapRow label="Lien" value={link.trim()} mono />
              <RecapRow label="Quantité" value={formatNumber(quantity)} />
              <RecapRow label="À payer" value={formatFCFA(price)} strong />
              <RecapRow label="Solde après" value={formatFCFA(balance - price)} />
            </dl>
            <p className="text-xs text-brand-gray">
              Le compte doit rester public pendant la livraison. Une commande passée sur un mauvais lien ne peut pas être remboursée.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => setReviewing(false)} disabled={order.isPending}>
                Modifier
              </Button>
              <Button onClick={() => order.mutate()} disabled={order.isPending}>
                {order.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {order.isPending ? "Envoi…" : `Payer ${formatFCFA(price)}`}
              </Button>
            </div>
          </div>
        ) : (
          <Button
            size="lg"
            className="w-full"
            disabled={missing > 0 && !qtyError}
            onClick={() => {
              setLinkTouched(true);
              if (canReview) setReviewing(true);
              else if (linkError) document.getElementById("order-link")?.focus();
              else if (qtyError) document.getElementById("order-qty")?.focus();
            }}
          >
            Continuer <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function OrderSuccess({ result, onAgain }: { result: OrderResult; onAgain: () => void }) {
  return (
    <Card className="border-brand-green/40">
      <CardContent className="flex flex-col items-center gap-3 px-6 py-10 text-center" role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-green/15">
          <CheckCircle2 className="h-8 w-8 text-brand-green-dark" aria-hidden />
        </span>
        <p className="text-lg font-semibold text-brand-navy">Commande enregistrée</p>
        <p className="text-sm text-brand-gray">
          {result.status === "queued"
            ? "Votre commande est payée et part chez notre partenaire dans quelques minutes."
            : "Votre commande est lancée. La livraison démarre généralement dans les minutes qui suivent."}
        </p>
        <dl className="mt-1 w-full space-y-1.5 rounded-xl bg-brand-offwhite p-4 text-left text-sm">
          <RecapRow label="N° de commande" value={result.orderNumber} mono />
          <RecapRow label="Service" value={result.serviceName} />
          <RecapRow label="Quantité" value={formatNumber(result.quantity)} />
          <RecapRow label="Payé" value={formatFCFA(result.charge)} strong />
          <RecapRow label="Nouveau solde" value={formatFCFA(result.balance)} />
        </dl>
        <div className="mt-2 grid w-full gap-2 sm:grid-cols-2">
          <Button asChild>
            <Link href={`/orders?order=${result.id}`}>Suivre ma commande</Link>
          </Button>
          <Button variant="outline" onClick={onAgain}>
            Autre commande
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

/** Smallest quantity accepted: the service minimum, or what reaches the minimum order amount. */
function effectiveMin(s: SmmService, rules?: OrderRules) {
  const byAmount = rules?.minOrderXaf && s.sellingPrice > 0 ? Math.ceil((rules.minOrderXaf * 1000) / s.sellingPrice) : 0;
  return Math.min(s.maxOrder, Math.max(s.minOrder, byAmount));
}

function defaultQuantity(s: SmmService, rules?: OrderRules, wanted?: number) {
  const min = effectiveMin(s, rules);
  if (wanted && wanted >= min && wanted <= s.maxOrder) return wanted;
  return Math.min(s.maxOrder, Math.max(min, 1000));
}

function RecapRow({ label, value, strong, mono }: { label: string; value: string; strong?: boolean; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-brand-gray">{label}</dt>
      <dd className={cn("min-w-0 break-all text-right text-brand-navy", strong && "font-semibold", mono && "font-mono text-xs leading-5")}>{value}</dd>
    </div>
  );
}
