import * as React from "react";
import { ArrowDown, ArrowUpRight, Heart, Moon, ShoppingBag, Sun } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { ClothingRailHero } from "./components/ClothingRailHero";
import { GarmentThumbnail, type GarmentViewMode } from "./components/GarmentIllustration";
import { BagDrawer, type BagItem } from "./components/BagDrawer";
import { NikeCampaignBanner } from "./components/NikeCampaignBanner";
import { TiltStage } from "./components/TiltCard";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { MountainHiker } from "./components/MountainHiker";
import { MarvelIntro } from "./components/MarvelIntro";
import {
  AdminDashboard,
  AdminLoginModal,
  type AdminSession,
  type PublicCatalogItem,
} from "./components/AdminDashboard";
import { GARMENT_COLLECTION, type CatalogGarment } from "./data/garments";
import { SITE_COPY, formatLocalizedPrice, type Locale } from "./data/i18n";

type CategoryFilter = "All" | CatalogGarment["category"];

const AVAILABLE_CATEGORIES = Array.from(
  new Set(GARMENT_COLLECTION.map((g) => g.category)),
) as CatalogGarment["category"][];

const CATEGORIES: CategoryFilter[] =
  AVAILABLE_CATEGORIES.length > 1 ? ["All", ...AVAILABLE_CATEGORIES] : [];

function getInitialLocale(): Locale {
  if (typeof window === "undefined") return "fr";
  try {
    const saved = window.localStorage.getItem("ivi-lang");
    return saved === "ar" ? "ar" : "fr";
  } catch {
    return "fr";
  }
}

function getInitialFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem("ivi-favorites");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [locale, setLocale] = React.useState<Locale>(getInitialLocale);
  const [darkMode, setDarkMode] = React.useState(false);
  const [category, setCategory] = React.useState<CategoryFilter>("All");
  const [selectedSizes, setSelectedSizes] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(GARMENT_COLLECTION.map((g) => [g.id, "M"])),
  );
  const [cardModes, setCardModes] = React.useState<Record<string, GarmentViewMode>>({});
  const [favorites, setFavorites] = React.useState<string[]>(getInitialFavorites);
  const [activeProductId, setActiveProductId] = React.useState<string | null>(null);
  const [bag, setBag] = React.useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = React.useState(false);
  const [justAddedId, setJustAddedId] = React.useState<string | null>(null);
  const [logoError, setLogoError] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [showIntro, setShowIntro] = React.useState(true);
  const [catalogMap, setCatalogMap] = React.useState<Record<string, PublicCatalogItem>>({});
  const [adminLoginOpen, setAdminLoginOpen] = React.useState(false);
  const [adminDashboardOpen, setAdminDashboardOpen] = React.useState(false);
  // Session token kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [adminSession, setAdminSession] = React.useState<AdminSession | null>(null);

  const copy = SITE_COPY[locale];
  const isRtl = locale === "ar";

  React.useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === "ar" ? "rtl" : "ltr";
    document.title = SITE_COPY[locale].metaTitle;
    try {
      window.localStorage.setItem("ivi-lang", locale);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [locale]);

  React.useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

  React.useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    try {
      window.localStorage.setItem("ivi-favorites", JSON.stringify(favorites));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [favorites]);

  const toggleFavorite = React.useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  const applyCatalog = React.useCallback((products: PublicCatalogItem[]) => {
    setCatalogMap(Object.fromEntries(products.map((p) => [p.id, p])));
  }, []);

  const handleCloseAdminLogin = React.useCallback(() => {
    setAdminLoginOpen(false);
  }, []);

  const handleCloseAdminDashboard = React.useCallback(() => {
    setAdminDashboardOpen(false);
  }, []);

  const handleLogoutAdmin = React.useCallback(() => {
    setAdminSession(null);
    setAdminDashboardOpen(false);
  }, []);

  const fetchCatalog = React.useCallback(async () => {
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { products?: PublicCatalogItem[] };
      if (Array.isArray(data.products)) {
        applyCatalog(data.products);
      }
    } catch {
      // Fall back gracefully to static initial garments when offline
    }
  }, [applyCatalog]);

  React.useEffect(() => {
    void fetchCatalog();
    const onFocus = () => {
      void fetchCatalog();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [fetchCatalog]);

  const localizedGarments = React.useMemo(
    () =>
      GARMENT_COLLECTION.map((item) => {
        const tr = copy.garments[item.id];
        const live = catalogMap[item.id];
        const effectivePrice = live ? live.finalPrice : item.price;
        const baseSellingPrice = live ? live.sellingPrice : item.price;
        const discountPercent = live ? live.discountPercent : 0;
        const stock = live ? live.quantity : undefined;
        const inStock = live ? live.inStock : true;
        return {
          ...item,
          name: tr?.name ?? item.name,
          description: tr?.description ?? item.description,
          fabricOrigin: tr?.fabricOrigin ?? item.fabricOrigin,
          details: tr?.details ?? item.details,
          price: effectivePrice,
          sellingPrice: baseSellingPrice,
          discountPercent,
          stock,
          inStock,
          tag: formatLocalizedPrice(effectivePrice, item.currency ?? "DA", locale),
        };
      }),
    [copy, locale, catalogMap],
  );

  // Keep existing bag line items synced with live prices, discounts, and stock
  const syncedBag = React.useMemo(
    () =>
      bag.map((entry) => {
        const latest = localizedGarments.find((g) => g.id === entry.garment.id);
        return latest ? { ...entry, garment: latest } : entry;
      }),
    [bag, localizedGarments],
  );

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  const filteredGarments = React.useMemo(
    () =>
      category === "All"
        ? localizedGarments
        : localizedGarments.filter((item) => item.category === category),
    [category, localizedGarments],
  );

  const activeProduct = React.useMemo(
    () =>
      activeProductId
        ? localizedGarments.find((item) => item.id === activeProductId) ?? null
        : null,
    [activeProductId, localizedGarments],
  );

  const addToBag = (garment: CatalogGarment) => {
    if (garment.stock === 0) return;
    const size = selectedSizes[garment.id] ?? "M";
    setBag((prev) => {
      const totalInBag = prev
        .filter((i) => i.garment.id === garment.id)
        .reduce((sum, i) => sum + i.quantity, 0);
      if (typeof garment.stock === "number" && totalInBag >= garment.stock) {
        return prev;
      }
      const existing = prev.find((i) => i.garment.id === garment.id && i.size === size);
      if (existing) {
        return prev.map((i) =>
          i.garment.id === garment.id && i.size === size
            ? { ...i, quantity: i.quantity + 1 }
            : i,
        );
      }
      return [...prev, { garment, size, quantity: 1 }];
    });
    setJustAddedId(garment.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === garment.id ? null : curr));
    }, 1200);
  };

  const updateQty = (id: string, size: string, delta: number) => {
    const liveStock = catalogMap[id]?.quantity;
    setBag((prev) => {
      if (delta > 0 && typeof liveStock === "number") {
        const totalInBag = prev
          .filter((item) => item.garment.id === id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (totalInBag + delta > liveStock) return prev;
      }
      return prev
        .map((item) =>
          item.garment.id === id && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0);
    });
  };

  const removeFromBag = (id: string, size: string) => {
    setBag((prev) => prev.filter((item) => !(item.garment.id === id && item.size === size)));
  };

  const categoryLabel = (cat: CategoryFilter) =>
    cat === "All" ? copy.categoryAll : copy.categories[cat];

  return (
    <MotionConfig reducedMotion="user">
    <MarvelIntro
      open={showIntro}
      locale={locale}
      skipLabel={copy.introSkip}
      subtitleLabel={copy.introSubtitle}
      taglineLabel={copy.introTagline}
      onComplete={() => setShowIntro(false)}
    />
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      {/* Top Navigation Bar: seamless transparent over campaign hero, turns solid on scroll */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "border-b border-border bg-background/95 backdrop-blur-md shadow-xs"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-2.5 lg:px-10">
          <a
            href="#campaign"
            className={`inline-flex items-center font-display text-2xl font-extrabold whitespace-nowrap shrink-0 transition-colors duration-300 ${
              scrolled ? "text-foreground" : "text-white"
            }`}
          >
            {logoError ? (
              <span>IVI</span>
            ) : (
              <span className="inline-flex h-12 w-24 items-center justify-start overflow-hidden">
                <img
                  src="/logo.png"
                  alt="IVI Outdoor Sports"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className={`h-full w-full origin-center scale-[2.2] object-contain transition-all duration-300 ${
                    scrolled ? "dark:invert" : "invert"
                  }`}
                />
              </span>
            )}
          </a>

          <nav
            aria-label={copy.navAria}
            className={`hidden md:flex items-center gap-8 text-[13px] font-semibold transition-colors duration-300 ${
              scrolled ? "text-foreground" : "text-white"
            } ${isRtl ? "" : "uppercase tracking-[0.06em]"}`}
          >
            <a
              href="#campaign"
              className="relative py-1 transition-opacity hover:opacity-65 whitespace-nowrap shrink-0"
            >
              {copy.navCampaign}
            </a>
            <a
              href="#rail"
              className="relative py-1 transition-opacity hover:opacity-65 whitespace-nowrap shrink-0"
            >
              {copy.navRail}
            </a>
            <a
              href="#collection"
              className="relative py-1 transition-opacity hover:opacity-65 whitespace-nowrap shrink-0"
            >
              {copy.navCollection}
            </a>
            <a
              href="#club"
              className="relative py-1 transition-opacity hover:opacity-65 whitespace-nowrap shrink-0"
            >
              {copy.navClub}
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label={copy.langSwitchAria}
              className="inline-flex items-center gap-1"
            >
              <button
                type="button"
                onClick={() => setLocale("fr")}
                aria-pressed={locale === "fr"}
                className={`inline-flex size-9 items-center justify-center rounded-full text-[11px] font-bold tracking-[0.04em] transition-colors duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                  locale === "fr"
                    ? scrolled
                      ? "bg-foreground text-background"
                      : "bg-white text-[#111111]"
                    : scrolled
                      ? "text-foreground/75 hover:bg-surface hover:text-foreground"
                      : "text-white/80 hover:bg-white/15 hover:text-white"
                }`}
              >
                FR
              </button>
              <button
                type="button"
                onClick={() => setLocale("ar")}
                aria-pressed={locale === "ar"}
                className={`inline-flex size-9 items-center justify-center rounded-full text-[11px] font-bold tracking-[0.04em] transition-colors duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                  locale === "ar"
                    ? scrolled
                      ? "bg-foreground text-background"
                      : "bg-white text-[#111111]"
                    : scrolled
                      ? "text-foreground/75 hover:bg-surface hover:text-foreground"
                      : "text-white/80 hover:bg-white/15 hover:text-white"
                }`}
              >
                AR
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-pressed={darkMode}
              aria-label={darkMode ? copy.daylight : copy.evening}
              className={`inline-flex size-9 items-center justify-center rounded-full transition-colors duration-300 shrink-0 cursor-pointer ${
                scrolled
                  ? "text-foreground/80 hover:bg-surface hover:text-foreground"
                  : "text-white/85 hover:bg-white/15 hover:text-white"
              }`}
            >
              {darkMode ? <Sun className="size-[18px]" strokeWidth={1.8} /> : <Moon className="size-[18px]" strokeWidth={1.8} />}
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`${copy.bagButton} (${bagCount})`}
              className={`relative inline-flex size-10 items-center justify-center rounded-full transition-colors duration-300 shrink-0 cursor-pointer ${
                scrolled
                  ? "text-foreground hover:bg-surface"
                  : "text-white hover:bg-white/15"
              }`}
            >
              <ShoppingBag className="size-5" strokeWidth={1.8} />
              {bagCount > 0 && (
                <span
                  dir="ltr"
                  className={`absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold tabular-nums transition-colors duration-300 ${
                    scrolled
                      ? "bg-foreground text-background"
                      : "bg-white text-[#111111]"
                  }`}
                >
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Nike-style Campaign Hero with 3D Circular Steel Rail Displaying All Articles */}
        <NikeCampaignBanner
          items={localizedGarments}
          copy={copy}
          locale={locale}
          isRtl={isRtl}
          onExploreGarment={(id) => setActiveProductId(id)}
        />

        {/* Interactive Clothing Rail Hero */}
        <div id="rail" className="bg-background">
          <ClothingRailHero
            items={localizedGarments}
            eyebrow={copy.heroEyebrow}
            heading={copy.heroHeading}
            caption={copy.heroCaption}
            autoplay
            hanger="none"
            labels={copy.railLabels}
            className="bg-background"
            action={
              <a
                href="#collection"
                className={`inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3 text-xs font-semibold text-background transition-opacity hover:opacity-85 whitespace-nowrap ${
                  isRtl ? "" : "uppercase tracking-[0.06em]"
                }`}
              >
                <span>{copy.heroCta}</span>
                <ArrowDown className="size-3.5" />
              </a>
            }
          />
        </div>

        {/* High-Contrast Athletic Control Bar */}
        <section
          aria-label={copy.railControlsAria}
          className="border-y border-border bg-surface"
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 text-xs lg:px-10">
            <div className="flex flex-wrap items-center gap-2.5 text-muted-foreground">
              <span
                className={`font-bold text-foreground ${
                  isRtl ? "" : "uppercase tracking-[0.06em]"
                }`}
              >
                {copy.railBrandLine}
              </span>
              <span aria-hidden="true">·</span>
              <span>{copy.railSubLine}</span>
            </div>
          </div>
        </section>

        {/* Nike / Adidas Flagship Product Listing Grid */}
        <section id="collection" className="mx-auto max-w-[1440px] px-6 py-16 lg:px-10 lg:py-24">
          <div className="flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end">
            <div>
              <p
                className={`text-xs font-semibold text-muted-foreground ${
                  isRtl ? "" : "tracking-[0.18em] uppercase"
                }`}
              >
                {copy.collectionEyebrow}
              </p>
              <h2
                className={`mt-1.5 font-display text-4xl font-extrabold leading-[0.95] text-balance sm:text-5xl ${
                  isRtl ? "" : "uppercase tracking-[-0.01em]"
                }`}
              >
                {copy.collectionHeading}
              </h2>
            </div>

            {CATEGORIES.length > 0 && (
              <div
                role="tablist"
                aria-label={copy.filterAria}
                className="flex flex-wrap items-center gap-2"
              >
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={category === cat}
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isRtl ? "" : "uppercase tracking-[0.04em]"
                    } ${
                      category === cat
                        ? "bg-foreground text-background"
                        : "bg-surface text-foreground hover:bg-border"
                    }`}
                  >
                    {categoryLabel(cat)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-x-5 gap-y-14 pt-16 sm:grid-cols-2 sm:pt-20 lg:grid-cols-3 lg:pt-24">
            {filteredGarments.map((item, idx) => {
              const selectedSize = selectedSizes[item.id] ?? "M";
              const mode: GarmentViewMode = cardModes[item.id] ?? "auto";
              const isAdded = justAddedId === item.id;
              const nextMode: GarmentViewMode =
                mode === "auto" ? "back" : mode === "back" ? "front" : "auto";
              const buttonLabel =
                mode === "auto" ? copy.viewBack : mode === "back" ? copy.viewFront : copy.viewAuto;

              const isFavorite = favorites.includes(item.id);

              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: (idx % 3) * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group relative flex flex-col"
                >
                  {idx === 0 && (
                    <div
                      dir="ltr"
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-0 z-20 flex -translate-x-1/2 -translate-y-full flex-col items-center select-none"
                    >
                      <img
                        src="/Khirou.gif"
                        alt=""
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="h-[88px] w-auto translate-y-[2px] select-none object-contain object-bottom drop-shadow-[0_6px_12px_rgba(0,0,0,0.22)] sm:h-[100px] lg:h-[112px]"
                      />
                      <span className="-mt-[2px] h-[4px] w-[54%] rounded-full bg-black/35 blur-[2.5px] dark:bg-black/65" />
                    </div>
                  )}

                  {/* Sharp studio-grey product frame with 3D tilt & glare sweep */}
                  <TiltStage
                    className="relative aspect-[4/5] w-full overflow-hidden bg-surface p-7 transition-colors duration-200 group-hover:bg-border/60"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveProductId(item.id)}
                      aria-label={`${copy.quickView} — ${item.name}`}
                      className="absolute inset-0 z-10 cursor-pointer"
                    />

                    <div
                      dir="ltr"
                      className="pointer-events-none absolute start-4 top-4 z-20 flex items-center gap-2 font-mono text-[11px] font-medium tabular-nums text-muted-foreground"
                    >
                      <span>
                        {String(idx + 1).padStart(2, "0")} / {String(filteredGarments.length).padStart(2, "0")}
                      </span>
                      {(item.discountPercent ?? 0) > 0 && item.stock !== 0 && (
                        <span className="bg-red-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          -{item.discountPercent}%
                        </span>
                      )}
                    </div>

                    {item.stock === 0 && (
                      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-background/55 backdrop-blur-[1px]">
                        <span className="bg-foreground px-4 py-1.5 text-xs font-bold text-background ltr:uppercase ltr:tracking-[0.12em]">
                          {copy.stock.outOfStock}
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(item.id);
                      }}
                      aria-pressed={isFavorite}
                      aria-label={isFavorite ? copy.favoriteAdded : copy.favoriteAdd}
                      className="absolute end-4 top-4 z-30 inline-flex size-9 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur-sm transition-transform duration-150 hover:scale-110 active:scale-95 cursor-pointer"
                    >
                      <Heart
                        className={`size-4 transition-colors ${
                          isFavorite ? "fill-foreground text-foreground" : ""
                        }`}
                      />
                    </button>

                    <div className="pointer-events-none h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.04]">
                      <GarmentThumbnail
                        kind={item.kind}
                        color={item.color}
                        trim={item.trim}
                        viewMode={mode}
                        turnOffsetDeg={idx * 42}
                        image={item.image}
                        backImage={item.backImage}
                        sideImage={item.sideImage}
                        alt={item.name}
                        imageScale={item.imageScale}
                        imageOffsetY={item.imageOffsetY}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCardModes((prev) => ({ ...prev, [item.id]: nextMode }));
                      }}
                      aria-label={`${buttonLabel} — ${item.name}`}
                      className={`absolute end-4 bottom-4 z-30 rounded-full bg-background/95 px-3.5 py-1.5 text-[11px] font-semibold text-foreground backdrop-blur-sm transition-colors hover:bg-foreground hover:text-background cursor-pointer whitespace-nowrap ${
                        isRtl ? "" : "uppercase tracking-[0.04em] text-[10px]"
                      }`}
                    >
                      {buttonLabel}
                    </button>
                  </TiltStage>

                  {/* Crisp Nike / Adidas PDP metadata stack */}
                  <div className="mt-4 flex flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-[15px] font-semibold leading-snug text-foreground">
                        <button
                          type="button"
                          onClick={() => setActiveProductId(item.id)}
                          className="text-start transition-opacity hover:opacity-70 cursor-pointer"
                        >
                          {item.name}
                        </button>
                      </h3>
                      <div dir="ltr" className="flex flex-col items-end shrink-0 whitespace-nowrap">
                        <span className="font-mono text-[15px] font-semibold tabular-nums text-foreground">
                          {formatLocalizedPrice(item.price, item.currency ?? "DA", locale)}
                        </span>
                        {(item.discountPercent ?? 0) > 0 &&
                          typeof item.sellingPrice === "number" && (
                            <span className="font-mono text-[11px] tabular-nums text-muted-foreground line-through">
                              {formatLocalizedPrice(
                                item.sellingPrice,
                                item.currency ?? "DA",
                                locale,
                              )}
                            </span>
                          )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
                      <span
                        aria-hidden="true"
                        className="size-3 shrink-0 border border-foreground/20"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{copy.categories[item.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.fabricOrigin}</span>
                      {typeof item.stock === "number" && item.stock > 0 && item.stock <= 5 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                            {copy.stock.lowStock(item.stock)}
                          </span>
                        </>
                      )}
                      {item.stock === 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                            {copy.stock.soldOutShort}
                          </span>
                        </>
                      )}
                    </div>

                    <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground line-clamp-2">
                      {item.description}
                    </p>

                    {/* Architectural rectangular size grid + solid Nike pill CTA */}
                    <div className="mt-auto flex flex-col gap-3 pt-4">
                      <div
                        role="group"
                        aria-label={`${copy.sizeAriaPrefix} ${item.name}`}
                        className="grid grid-cols-4 gap-1.5"
                      >
                        {item.sizes.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              setSelectedSizes((prev) => ({ ...prev, [item.id]: sz }))
                            }
                            aria-pressed={selectedSize === sz}
                            className={`h-9 font-mono text-xs font-medium transition-colors cursor-pointer ${
                              selectedSize === sz
                                ? "border border-foreground bg-foreground text-background font-semibold"
                                : "border border-border bg-background text-foreground hover:border-foreground"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={item.stock === 0}
                        onClick={() => addToBag(item)}
                        className={`inline-flex h-11 w-full items-center justify-center rounded-full px-6 text-xs font-semibold transition-opacity whitespace-nowrap ${
                          isRtl ? "" : "uppercase tracking-[0.06em]"
                        } ${
                          item.stock === 0
                            ? "bg-muted text-muted-foreground cursor-not-allowed"
                            : "bg-foreground text-background hover:opacity-85 cursor-pointer"
                        }`}
                      >
                        {item.stock === 0
                          ? copy.stock.outOfStock
                          : isAdded
                            ? copy.addedToBag
                            : copy.addToBag}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>
      </main>

      {/* Bold Monochrome Flagship Footer with sweeping mountain wave emerging above */}
      <footer id="club" className="relative mt-28 overflow-x-clip bg-[#111111] text-white sm:mt-32 lg:mt-40 dark:bg-[#050505]">
        <MountainHiker
          onSecretTrigger={() => {
            if (adminSession) setAdminDashboardOpen(true);
            else setAdminLoginOpen(true);
          }}
        />
        <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-6 py-6 text-xs text-white/70 sm:flex-row sm:items-center sm:py-7 lg:px-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center font-display text-lg font-extrabold text-white">
              {logoError ? (
                <span>IVI</span>
              ) : (
                <span className="inline-flex h-8 w-16 items-center justify-center overflow-hidden">
                  <img
                    src="/logo.png"
                    alt="IVI Outdoor Sports"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoError(true)}
                    className="h-full w-full origin-center scale-[2.2] object-contain invert"
                  />
                </span>
              )}
            </span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="font-medium text-white">{copy.footerTagline}</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span>{copy.footerCopyright}</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
                setShowIntro(true);
              }}
              className="font-medium text-white/80 transition-colors hover:text-white whitespace-nowrap cursor-pointer"
            >
              {copy.replayIntro}
            </button>
            <a
              href="#rail"
              className="inline-flex items-center gap-1 font-medium text-white/80 transition-colors hover:text-white whitespace-nowrap"
            >
              <span>{copy.backToRail}</span>
              <ArrowUpRight className="size-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="font-medium text-white/80 transition-colors hover:text-white whitespace-nowrap cursor-pointer"
            >
              {copy.openBag} (<span dir="ltr" className="font-mono tabular-nums">{bagCount}</span>)
            </button>
          </div>
        </div>
      </footer>

      <BagDrawer
        open={bagOpen}
        locale={locale}
        items={syncedBag}
        onClose={() => setBagOpen(false)}
        onUpdateQty={updateQty}
        onRemove={removeFromBag}
        onClear={() => setBag([])}
        onCatalogSync={applyCatalog}
      />

      <ProductDetailModal
        item={activeProduct}
        locale={locale}
        selectedSize={activeProduct ? (selectedSizes[activeProduct.id] ?? "M") : "M"}
        isFavorite={activeProduct ? favorites.includes(activeProduct.id) : false}
        onSelectSize={(id, sz) => setSelectedSizes((prev) => ({ ...prev, [id]: sz }))}
        onToggleFavorite={toggleFavorite}
        onAddToBag={addToBag}
        onClose={() => setActiveProductId(null)}
      />

      <AdminLoginModal
        open={adminLoginOpen}
        locale={locale}
        onClose={handleCloseAdminLogin}
        onSuccess={(session) => {
          setAdminSession(session);
          setAdminLoginOpen(false);
          setAdminDashboardOpen(true);
        }}
      />

      {adminSession && (
        <AdminDashboard
          open={adminDashboardOpen}
          locale={locale}
          session={adminSession}
          onClose={handleCloseAdminDashboard}
          onLogout={handleLogoutAdmin}
          onCatalogSync={applyCatalog}
        />
      )}
    </div>
    </MotionConfig>
  );
}
