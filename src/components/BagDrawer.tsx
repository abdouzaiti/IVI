import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Home,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import type { CatalogGarment } from "../data/garments";
import { SITE_COPY, formatLocalizedPrice, type Locale } from "../data/i18n";
import { ALGERIA_WILAYAS } from "../data/algeriaLocations";
import type { PublicCatalogItem } from "./AdminDashboard";

export interface BagItem {
  garment: CatalogGarment;
  size: string;
  quantity: number;
}

interface BagDrawerProps {
  open: boolean;
  locale: Locale;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (id: string, size: string, delta: number) => void;
  onRemove: (id: string, size: string) => void;
  onClear: () => void;
  onCatalogSync?: (catalog: PublicCatalogItem[]) => void;
}

type DeliveryType = "home" | "office";

interface ConfirmedOrderSnapshot {
  ref: string;
  customerName: string;
  customerPhone: string;
  shippingWilaya: string;
  shippingCommune: string;
  deliveryType: DeliveryType;
  subtotalText: string;
}

export function BagDrawer({
  open,
  locale,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
  onCatalogSync,
}: BagDrawerProps) {
  const [customerName, setCustomerName] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [wilayaCode, setWilayaCode] = React.useState("");
  const [communeIndex, setCommuneIndex] = React.useState("");
  const [deliveryType, setDeliveryType] = React.useState<DeliveryType>("home");
  const [confirmed, setConfirmed] = React.useState<ConfirmedOrderSnapshot | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [checkoutError, setCheckoutError] = React.useState<string | null>(null);

  const closeBtnRef = React.useRef<HTMLButtonElement>(null);
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  const copy = SITE_COPY[locale];
  const t = copy.bag;
  const isRtl = locale === "ar";
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const selectedWilaya = React.useMemo(
    () => ALGERIA_WILAYAS.find((w) => w.code === wilayaCode) ?? null,
    [wilayaCode],
  );

  const selectedCommune = React.useMemo(() => {
    if (!selectedWilaya || communeIndex === "") return null;
    const idx = Number(communeIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= selectedWilaya.communes.length) {
      return null;
    }
    return selectedWilaya.communes[idx];
  }, [selectedWilaya, communeIndex]);

  React.useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  if (typeof document === "undefined") return null;

  const totalPieces = items.reduce((acc, i) => acc + i.quantity, 0);

  const usdSubtotal = items.reduce(
    (sum, entry) =>
      sum + ((entry.garment.currency ?? "USD") === "USD" ? entry.garment.price * entry.quantity : 0),
    0,
  );
  const daSubtotal = items.reduce(
    (sum, entry) => sum + (entry.garment.currency === "DA" ? entry.garment.price * entry.quantity : 0),
    0,
  );
  const formatCombined = (usd: number, da: number) => {
    const parts: string[] = [];
    if (usd > 0) parts.push(formatLocalizedPrice(usd, "USD", locale));
    if (da > 0) parts.push(formatLocalizedPrice(da, "DA", locale));
    return parts.join(" + ") || formatLocalizedPrice(0, "DA", locale);
  };

  const subtotalText = formatCombined(usdSubtotal, daSubtotal);

  const handleWilayaChange = (nextCode: string) => {
    setWilayaCode(nextCode);
    setCommuneIndex("");
    setCheckoutError(null);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || submitting) return;

    const trimmedName = customerName.trim();
    const trimmedPhone = customerPhone.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, "");

    if (!trimmedName) {
      setCheckoutError(t.checkoutError);
      return;
    }
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      setCheckoutError(t.phoneError);
      return;
    }
    if (!selectedWilaya || !selectedCommune) {
      setCheckoutError(t.locationError);
      return;
    }

    const shippingWilaya = `${selectedWilaya.code} - ${selectedWilaya.nameFr}`;
    const shippingCommune = selectedCommune[0];

    setSubmitting(true);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: trimmedName,
          customerPhone: trimmedPhone,
          shippingWilaya,
          shippingCommune,
          deliveryType,
          items: items.map((entry) => ({
            id: entry.garment.id,
            size: entry.size,
            quantity: entry.quantity,
          })),
        }),
      });

      const data = (await res.json().catch(() => null)) as
        | {
            orderRef?: string;
            products?: PublicCatalogItem[];
            error?: string;
            productId?: string;
            productName?: string;
            available?: number;
          }
        | null;

      if (res.status === 409 && data?.error === "INSUFFICIENT_STOCK") {
        const localizedName =
          (data.productId && copy.garments[data.productId]?.name) || data.productName || "";
        setCheckoutError(t.stockLimitError(localizedName, data.available ?? 0));
        return;
      }

      if (!res.ok || !data?.orderRef) {
        if (data?.error === "Invalid phone number") {
          setCheckoutError(t.phoneError);
        } else {
          setCheckoutError(t.checkoutError);
        }
        return;
      }

      if (Array.isArray(data.products) && onCatalogSync) {
        onCatalogSync(data.products);
      }

      const displayWilaya = isRtl
        ? `${selectedWilaya.code} - ${selectedWilaya.nameAr}`
        : `${selectedWilaya.code} - ${selectedWilaya.nameFr}`;
      const displayCommune = isRtl ? selectedCommune[1] : selectedCommune[0];

      setConfirmed({
        ref: data.orderRef,
        customerName: trimmedName,
        customerPhone: trimmedPhone,
        shippingWilaya: displayWilaya,
        shippingCommune: displayCommune,
        deliveryType,
        subtotalText,
      });
      setCustomerName("");
      setCustomerPhone("");
      setWilayaCode("");
      setCommuneIndex("");
      setDeliveryType("home");
      onClear();
    } catch {
      setCheckoutError(t.checkoutError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmed(null);
    setCheckoutError(null);
    onClose();
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.dialogAria}
          dir={isRtl ? "rtl" : "ltr"}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col bg-background text-foreground"
        >
          {/* Sticky top bar */}
          <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-5 sm:h-20 sm:px-8">
              <div className="flex items-center gap-4 min-w-0">
                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground cursor-pointer shrink-0"
                >
                  <BackIcon className="size-4" />
                  <span className="hidden sm:inline">{t.backToShop}</span>
                </button>
                <span className="h-5 w-px bg-border shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2.5">
                    <h2 className="truncate font-display text-lg font-extrabold tracking-tight sm:text-2xl">
                      {t.title}
                    </h2>
                    {!confirmed && (
                      <span className="font-mono text-xs tabular-nums text-muted-foreground whitespace-nowrap">
                        {t.orderCountLabel(totalPieces)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                aria-label={t.closeAria}
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </header>

          {/* Scrollable full-screen content */}
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-[1240px] px-5 py-8 sm:px-8 sm:py-12">
              {confirmed ? (
                <div className="mx-auto max-w-xl py-10 sm:py-16">
                  <div className="border border-border bg-card p-8 sm:p-10">
                    <div className="flex size-12 items-center justify-center bg-foreground text-background">
                      <Check className="size-6" strokeWidth={2.5} />
                    </div>
                    <p className="mt-6 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      {t.orderLabel} · <span dir="ltr" className="text-foreground font-semibold">{confirmed.ref}</span>
                    </p>
                    <h3 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                      {t.confirmedTitle}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {t.confirmedBodyNamed(
                        confirmed.customerName,
                        `${confirmed.shippingWilaya}, ${confirmed.shippingCommune}`,
                      )}
                    </p>

                    <dl className="mt-8 divide-y divide-border border-y border-border text-sm">
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-muted-foreground">{t.confirmedNameLabel}</dt>
                        <dd className="font-semibold text-foreground">{confirmed.customerName}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-muted-foreground">{t.confirmedPhoneLabel}</dt>
                        <dd dir="ltr" className="font-mono font-semibold tabular-nums text-foreground">
                          {confirmed.customerPhone}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-muted-foreground">{t.confirmedLocationLabel}</dt>
                        <dd className="text-end font-semibold text-foreground">
                          {confirmed.shippingWilaya} — {confirmed.shippingCommune}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-muted-foreground">{t.confirmedDeliveryTypeLabel}</dt>
                        <dd className="font-semibold text-foreground">
                          {confirmed.deliveryType === "office" ? t.deliveryOffice : t.deliveryHome}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-muted-foreground">{t.total}</dt>
                        <dd className="text-end font-bold text-foreground">
                          <span dir="ltr" className="font-mono text-base tabular-nums">
                            {confirmed.subtotalText}
                          </span>{" "}
                          <span className="text-xs font-semibold text-muted-foreground">
                            {t.plusDeliverySuffix}
                          </span>
                        </dd>
                      </div>
                    </dl>

                    <button
                      type="button"
                      onClick={handleClose}
                      className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-foreground px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.08em] text-background transition-opacity hover:opacity-85 cursor-pointer"
                    >
                      {t.returnToRail}
                    </button>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="mx-auto flex max-w-md flex-col items-center justify-center py-24 text-center">
                  <div className="flex size-16 items-center justify-center border border-border bg-card text-muted-foreground">
                    <ShoppingBag className="size-7" strokeWidth={1.6} />
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                    {t.emptyTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.emptyBody}</p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-8 inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.08em] text-background transition-opacity hover:opacity-85 cursor-pointer"
                  >
                    <BackIcon className="size-3.5" />
                    <span>{t.backToShop}</span>
                  </button>
                </div>
              ) : (
                <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(380px,1fr)] lg:items-start lg:gap-12">
                  {/* LEFT COLUMN: Complete order items */}
                  <section aria-labelledby="checkout-items-heading">
                    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                          {t.sectionEyebrow}
                        </p>
                        <h3
                          id="checkout-items-heading"
                          className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
                        >
                          {t.itemsHeading}
                        </h3>
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                        {totalPieces} {t.piecesUnit}
                      </span>
                    </div>

                    <ul className="divide-y divide-border border-b border-border">
                      {items.map((entry) => {
                        const localized = copy.garments[entry.garment.id];
                        const name = localized?.name ?? entry.garment.name;
                        const categoryLabel = copy.categories[entry.garment.category];
                        const hasDiscount =
                          (entry.garment.discountPercent ?? 0) > 0 &&
                          typeof entry.garment.sellingPrice === "number";
                        const totalForProductInBag = items
                          .filter((it) => it.garment.id === entry.garment.id)
                          .reduce((s, it) => s + it.quantity, 0);
                        const atStockLimit =
                          typeof entry.garment.stock === "number" &&
                          totalForProductInBag >= entry.garment.stock;

                        return (
                          <li
                            key={`${entry.garment.id}-${entry.size}`}
                            className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                          >
                            <div className="flex items-start gap-4 sm:items-center sm:gap-5 min-w-0">
                              <div className="relative size-24 shrink-0 overflow-hidden border border-border bg-surface sm:size-28">
                                <img
                                  src={entry.garment.image}
                                  alt={name}
                                  referrerPolicy="no-referrer"
                                  className="size-full object-contain p-2"
                                />
                              </div>

                              <div className="min-w-0">
                                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                                  {categoryLabel}
                                </p>
                                <h4 className="mt-0.5 text-base font-semibold leading-snug text-foreground">
                                  {name}
                                </h4>
                                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                  <span>
                                    {t.sizeLabel} :{" "}
                                    <strong dir="ltr" className="font-semibold text-foreground">
                                      {entry.size}
                                    </strong>
                                  </span>
                                  <span dir="ltr" className="font-mono tabular-nums">
                                    {formatLocalizedPrice(
                                      entry.garment.price,
                                      entry.garment.currency ?? "DA",
                                      locale,
                                    )}{" "}
                                    / {t.piecesUnit === "pcs" ? "u" : "قطعة"}
                                  </span>
                                  {hasDiscount && (
                                    <span dir="ltr" className="font-mono font-bold text-red-600 dark:text-red-400">
                                      -{entry.garment.discountPercent}%
                                    </span>
                                  )}
                                </div>

                                <div className="mt-4 flex items-center gap-3">
                                  <div className="inline-flex items-center border border-border bg-card">
                                    <button
                                      type="button"
                                      aria-label={`${t.decQtyAria} ${name}`}
                                      onClick={() => onUpdateQty(entry.garment.id, entry.size, -1)}
                                      className="flex size-9 items-center justify-center text-muted-foreground transition-colors hover:bg-surface hover:text-foreground cursor-pointer"
                                    >
                                      <Minus className="size-3.5" />
                                    </button>
                                    <span
                                      dir="ltr"
                                      className="w-10 text-center font-mono text-sm font-semibold tabular-nums"
                                    >
                                      {entry.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      aria-label={`${t.incQtyAria} ${name}`}
                                      disabled={atStockLimit}
                                      onClick={() => onUpdateQty(entry.garment.id, entry.size, 1)}
                                      className="flex size-9 items-center justify-center text-muted-foreground transition-colors hover:bg-surface hover:text-foreground disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <Plus className="size-3.5" />
                                    </button>
                                  </div>

                                  <button
                                    type="button"
                                    aria-label={`${t.removeAria} ${name}`}
                                    onClick={() => onRemove(entry.garment.id, entry.size)}
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="size-3.5" />
                                    <span>{t.removeAria}</span>
                                  </button>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-baseline justify-between border-t border-border/60 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0 shrink-0">
                              <span className="text-xs text-muted-foreground sm:hidden">{t.total}</span>
                              <div className="flex flex-col items-end">
                                <span
                                  dir="ltr"
                                  className="font-mono text-lg font-bold tabular-nums text-foreground whitespace-nowrap"
                                >
                                  {formatLocalizedPrice(
                                    entry.garment.price * entry.quantity,
                                    entry.garment.currency ?? "DA",
                                    locale,
                                  )}
                                </span>
                                {hasDiscount && (
                                  <span
                                    dir="ltr"
                                    className="font-mono text-xs tabular-nums text-muted-foreground line-through"
                                  >
                                    {formatLocalizedPrice(
                                      (entry.garment.sellingPrice ?? entry.garment.price) *
                                        entry.quantity,
                                      entry.garment.currency ?? "DA",
                                      locale,
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>

                    {/* Delivery info note (no fixed price) */}
                    <div className="mt-6 flex items-center gap-3 border border-border bg-card p-4 text-xs text-muted-foreground">
                      <Truck className="size-4 shrink-0 text-foreground" />
                      <span>
                        <strong className="font-semibold text-foreground">{t.deliveryTypeLabel} :</strong>{" "}
                        {t.deliveryHome} / {t.deliveryOffice}. {t.shippingOnDeliveryNote}
                      </span>
                    </div>
                  </section>

                  {/* RIGHT COLUMN: Sticky summary + EXACTLY 4 customer delivery fields */}
                  <aside className="lg:sticky lg:top-28">
                    <form
                      onSubmit={handleCheckout}
                      noValidate
                      className="border border-border bg-card p-6 sm:p-8"
                    >
                      <h3 className="font-display text-xl font-extrabold tracking-tight text-foreground">
                        {t.deliveryHeading}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {t.deliverySubtitle}
                      </p>

                      {/* Customer details: ONLY Nom complet, Téléphone, Wilaya, Baladia */}
                      <div className="mt-6 space-y-4">
                        {/* 1. Nom complet */}
                        <div>
                          <label
                            htmlFor="checkout-full-name"
                            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground"
                          >
                            <User className="size-3.5 text-muted-foreground" />
                            <span>{t.fullNameLabel}</span>
                            <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
                          </label>
                          <input
                            id="checkout-full-name"
                            name="customerName"
                            type="text"
                            required
                            autoComplete="name"
                            placeholder={t.namePlaceholder}
                            value={customerName}
                            onChange={(e) => {
                              setCustomerName(e.target.value);
                              if (checkoutError) setCheckoutError(null);
                            }}
                            className="h-11 w-full border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-foreground focus:outline-none"
                          />
                        </div>

                        {/* 2. Téléphone */}
                        <div>
                          <label
                            htmlFor="checkout-phone"
                            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground"
                          >
                            <Phone className="size-3.5 text-muted-foreground" />
                            <span>{t.phoneLabel}</span>
                            <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
                          </label>
                          <input
                            id="checkout-phone"
                            name="customerPhone"
                            type="tel"
                            inputMode="tel"
                            dir="ltr"
                            required
                            autoComplete="tel"
                            placeholder={t.phonePlaceholder}
                            value={customerPhone}
                            onChange={(e) => {
                              setCustomerPhone(e.target.value);
                              if (checkoutError) setCheckoutError(null);
                            }}
                            className="h-11 w-full border border-border bg-background px-3.5 text-sm font-mono tabular-nums text-foreground placeholder:text-muted-foreground transition-colors focus:border-foreground focus:outline-none"
                          />
                        </div>

                        {/* 3. Wilaya (all 58 Algerian wilayas dropdown) */}
                        <div>
                          <label
                            htmlFor="checkout-wilaya"
                            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground"
                          >
                            <MapPin className="size-3.5 text-muted-foreground" />
                            <span>{t.wilayaLabel}</span>
                            <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
                          </label>
                          <div className="relative">
                            <select
                              id="checkout-wilaya"
                              name="shippingWilaya"
                              required
                              value={wilayaCode}
                              onChange={(e) => handleWilayaChange(e.target.value)}
                              className="h-11 w-full appearance-none border border-border bg-background px-3.5 pe-10 text-sm text-foreground transition-colors focus:border-foreground focus:outline-none cursor-pointer"
                            >
                              <option value="">{t.wilayaPlaceholder}</option>
                              {ALGERIA_WILAYAS.map((w) => (
                                <option key={w.code} value={w.code}>
                                  {w.code} — {isRtl ? w.nameAr : w.nameFr}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              className="pointer-events-none absolute top-1/2 end-3 size-4 -translate-y-1/2 text-muted-foreground"
                              aria-hidden="true"
                            />
                          </div>
                        </div>

                        {/* 4. Baladia / Commune (dynamic dropdown for selected wilaya) */}
                        <div>
                          <label
                            htmlFor="checkout-commune"
                            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground"
                          >
                            <MapPin className="size-3.5 text-muted-foreground" />
                            <span>{t.communeLabel}</span>
                            <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
                          </label>
                          <div className="relative">
                            <select
                              id="checkout-commune"
                              name="shippingCommune"
                              required
                              disabled={!selectedWilaya}
                              value={communeIndex}
                              onChange={(e) => {
                                setCommuneIndex(e.target.value);
                                if (checkoutError) setCheckoutError(null);
                              }}
                              className="h-11 w-full appearance-none border border-border bg-background px-3.5 pe-10 text-sm text-foreground transition-colors focus:border-foreground focus:outline-none disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted-foreground cursor-pointer"
                            >
                              <option value="">
                                {selectedWilaya ? t.communePlaceholder : t.selectWilayaFirst}
                              </option>
                              {selectedWilaya?.communes.map(([fr, ar], idx) => (
                                <option key={`${selectedWilaya.code}-${idx}`} value={String(idx)}>
                                  {isRtl ? ar : fr}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              className="pointer-events-none absolute top-1/2 end-3 size-4 -translate-y-1/2 text-muted-foreground"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                        {/* 5. Delivery mode: À domicile / Au bureau */}
                        <div>
                          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                            <Truck className="size-3.5 text-muted-foreground" />
                            <span>{t.deliveryTypeLabel}</span>
                            <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
                          </span>
                          <div
                            role="radiogroup"
                            aria-label={t.deliveryTypeLabel}
                            className="grid grid-cols-2 gap-2.5"
                          >
                            <button
                              type="button"
                              role="radio"
                              aria-checked={deliveryType === "home"}
                              onClick={() => setDeliveryType("home")}
                              className={`flex flex-col items-start gap-1 border p-3 text-start transition-colors cursor-pointer ${
                                deliveryType === "home"
                                  ? "border-foreground bg-foreground text-background"
                                  : "border-border bg-background text-foreground hover:border-foreground/50"
                              }`}
                            >
                              <span className="flex items-center gap-2 text-xs font-bold">
                                <Home className="size-3.5 shrink-0" />
                                <span>{t.deliveryHome}</span>
                              </span>
                              <span
                                className={`text-[11px] ${
                                  deliveryType === "home"
                                    ? "text-background/75"
                                    : "text-muted-foreground"
                                }`}
                              >
                                {t.deliveryHomeSub}
                              </span>
                            </button>

                            <button
                              type="button"
                              role="radio"
                              aria-checked={deliveryType === "office"}
                              onClick={() => setDeliveryType("office")}
                              className={`flex flex-col items-start gap-1 border p-3 text-start transition-colors cursor-pointer ${
                                deliveryType === "office"
                                  ? "border-foreground bg-foreground text-background"
                                  : "border-border bg-background text-foreground hover:border-foreground/50"
                              }`}
                            >
                              <span className="flex items-center gap-2 text-xs font-bold">
                                <Building2 className="size-3.5 shrink-0" />
                                <span>{t.deliveryOffice}</span>
                              </span>
                              <span
                                className={`text-[11px] ${
                                  deliveryType === "office"
                                    ? "text-background/75"
                                    : "text-muted-foreground"
                                }`}
                              >
                                {t.deliveryOfficeSub}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Order summary (no fixed shipping price) */}
                      <div className="mt-7 border-t border-border pt-5">
                        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                          {t.summaryHeading}
                        </p>
                        <div className="space-y-2.5 text-sm">
                          <div className="flex justify-between text-muted-foreground">
                            <span>{t.subtotal}</span>
                            <span dir="ltr" className="font-mono tabular-nums text-foreground">
                              {subtotalText}
                            </span>
                          </div>
                          <div className="flex justify-between gap-2 text-muted-foreground">
                            <span>
                              {t.shipping}{" "}
                              <span className="text-[11px]">
                                ({deliveryType === "office" ? t.deliveryOffice : t.deliveryHome})
                              </span>
                            </span>
                            <span className="text-xs font-medium text-foreground">
                              {t.plusDeliverySuffix}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3 text-base font-bold text-foreground">
                            <span>{t.total}</span>
                            <span className="text-end">
                              <span dir="ltr" className="font-mono text-lg tabular-nums">
                                {subtotalText}
                              </span>{" "}
                              <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">
                                {t.plusDeliverySuffix}
                              </span>
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-foreground">
                            {t.shippingOnDeliveryNote}
                          </p>
                        </div>
                      </div>

                      {checkoutError && (
                        <p
                          role="alert"
                          className="mt-4 border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
                        >
                          {checkoutError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="mt-6 w-full rounded-full bg-foreground px-6 py-4 text-xs font-bold uppercase tracking-[0.08em] text-background transition-opacity hover:opacity-85 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                      >
                        {submitting ? (
                          t.submitting
                        ) : (
                          <>
                            {t.submitPrefix} — <span dir="ltr">{subtotalText}</span>{" "}
                            <span className="font-semibold opacity-80">{t.plusDeliverySuffix}</span>
                          </>
                        )}
                      </button>

                      <p className="mt-3 text-center text-[11px] text-muted-foreground">
                        {t.codNote}
                      </p>
                    </form>
                  </aside>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
