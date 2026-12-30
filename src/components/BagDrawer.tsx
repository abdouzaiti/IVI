import * as React from "react";
import { Minus, Plus, Trash2, X, Check } from "lucide-react";
import type { CatalogGarment } from "../data/garments";
import { SITE_COPY, formatLocalizedPrice, type Locale } from "../data/i18n";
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
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [shippingCity, setShippingCity] = React.useState("");
  const [orderRef, setOrderRef] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [checkoutError, setCheckoutError] = React.useState<string | null>(null);
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);

  const copy = SITE_COPY[locale];
  const t = copy.bag;

  React.useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const usdSubtotal = items.reduce(
    (sum, entry) =>
      sum + ((entry.garment.currency ?? "USD") === "USD" ? entry.garment.price * entry.quantity : 0),
    0,
  );
  const daSubtotal = items.reduce(
    (sum, entry) => sum + (entry.garment.currency === "DA" ? entry.garment.price * entry.quantity : 0),
    0,
  );
  const usdShipping = usdSubtotal >= 300 || usdSubtotal === 0 ? 0 : 18;
  const daShipping = daSubtotal >= 6000 || daSubtotal === 0 ? 0 : 500;
  const usdTotal = usdSubtotal + usdShipping;
  const daTotal = daSubtotal + daShipping;

  const formatCombined = (usd: number, da: number) => {
    const parts: string[] = [];
    if (usd > 0) parts.push(formatLocalizedPrice(usd, "USD", locale));
    if (da > 0) parts.push(formatLocalizedPrice(da, "DA", locale));
    return parts.join(" + ") || formatLocalizedPrice(0, "DA", locale);
  };

  const subtotalText = formatCombined(usdSubtotal, daSubtotal);
  const shippingText =
    usdShipping === 0 && daShipping === 0 ? t.shippingFree : formatCombined(usdShipping, daShipping);
  const totalText = formatCombined(usdTotal, daTotal);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || submitting) return;
    setSubmitting(true);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingCity,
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
        setCheckoutError(t.checkoutError);
        return;
      }

      if (Array.isArray(data.products) && onCatalogSync) {
        onCatalogSync(data.products);
      }
      setOrderRef(data.orderRef);
      onClear();
    } catch {
      setCheckoutError(t.checkoutError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.dialogAria}
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-foreground/25 backdrop-blur-xs transition-opacity"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-s border-border bg-background text-foreground shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div className="flex items-baseline gap-3">
            <h2 className="font-display text-2xl font-extrabold tracking-tight">{t.title}</h2>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {items.reduce((acc, i) => acc + i.quantity, 0)} {t.piecesUnit}
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {orderRef ? (
            <div className="flex h-full flex-col items-start justify-center gap-4 py-12">
              <div className="flex size-10 items-center justify-center border border-border bg-card text-foreground">
                <Check className="size-4" />
              </div>
              <div>
                <p className="font-mono text-xs text-muted-foreground">
                  {t.orderLabel} <span dir="ltr">{orderRef}</span>
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold">{t.confirmedTitle}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {customerName
                    ? t.confirmedBodyNamed(customerName, shippingCity)
                    : t.confirmedBodyAnon(shippingCity)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOrderRef(null);
                  onClose();
                }}
                className="mt-2 inline-flex items-center justify-center rounded-full bg-foreground px-6 py-2.5 text-xs font-semibold text-background transition-opacity hover:opacity-85 whitespace-nowrap cursor-pointer"
              >
                {t.returnToRail}
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 py-16 text-center">
              <p className="font-serif text-xl font-medium text-foreground">{t.emptyTitle}</p>
              <p className="max-w-[30ch] text-sm text-muted-foreground">{t.emptyBody}</p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((entry) => {
                const localized = copy.garments[entry.garment.id];
                const name = localized?.name ?? entry.garment.name;
                const categoryLabel = copy.categories[entry.garment.category];
                return (
                  <li
                    key={`${entry.garment.id}-${entry.size}`}
                    className="flex items-start justify-between gap-4 py-5 first:pt-0"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className="size-12 shrink-0 border border-border"
                        style={{ backgroundColor: entry.garment.color }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground">{name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {t.sizeLabel} {entry.size} · {categoryLabel}
                        </p>
                        <div className="mt-3 inline-flex items-center border border-border bg-card">
                          <button
                            type="button"
                            aria-label={`${t.decQtyAria} ${name}`}
                            onClick={() => onUpdateQty(entry.garment.id, entry.size, -1)}
                            className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                          >
                            <Minus className="size-3" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`${t.incQtyAria} ${name}`}
                            disabled={
                              typeof entry.garment.stock === "number" &&
                              items
                                .filter((it) => it.garment.id === entry.garment.id)
                                .reduce((s, it) => s + it.quantity, 0) >= entry.garment.stock
                            }
                            onClick={() => onUpdateQty(entry.garment.id, entry.size, 1)}
                            className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Plus className="size-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span dir="ltr" className="font-mono text-sm font-semibold tabular-nums whitespace-nowrap">
                        {formatLocalizedPrice(
                          entry.garment.price * entry.quantity,
                          entry.garment.currency ?? "DA",
                          locale,
                        )}
                      </span>
                      {(entry.garment.discountPercent ?? 0) > 0 &&
                        typeof entry.garment.sellingPrice === "number" && (
                          <div dir="ltr" className="flex items-center gap-1.5 text-[11px]">
                            <span className="font-mono tabular-nums text-muted-foreground line-through">
                              {formatLocalizedPrice(
                                entry.garment.sellingPrice * entry.quantity,
                                entry.garment.currency ?? "DA",
                                locale,
                              )}
                            </span>
                            <span className="font-mono font-bold text-red-600 dark:text-red-400">
                              -{entry.garment.discountPercent}%
                            </span>
                          </div>
                        )}
                      <button
                        type="button"
                        aria-label={`${t.removeAria} ${name}`}
                        onClick={() => onRemove(entry.garment.id, entry.size)}
                        className="mt-1 text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && !orderRef && (
          <form onSubmit={handleCheckout} className="border-t border-border bg-card px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>{t.subtotal}</span>
                <span dir="ltr" className="font-mono tabular-nums">{subtotalText}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>{t.shipping}</span>
                <span className="font-mono tabular-nums">{shippingText}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-medium text-foreground">
                <span>{t.total}</span>
                <span dir="ltr" className="font-mono tabular-nums">{totalText}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder={t.namePlaceholder}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="col-span-2 border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
              />
              <input
                type="email"
                required
                placeholder={t.emailPlaceholder}
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
              />
              <input
                type="tel"
                placeholder={t.phonePlaceholder}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder={t.cityPlaceholder}
                value={shippingCity}
                onChange={(e) => setShippingCity(e.target.value)}
                className="col-span-2 border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            {checkoutError && (
              <p
                role="alert"
                className="mt-3 border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300"
              >
                {checkoutError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-4 w-full rounded-full bg-foreground px-6 py-3.5 text-xs font-semibold text-background transition-opacity hover:opacity-85 disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {submitting ? (
                t.submitting
              ) : (
                <>
                  {t.submitPrefix} — <span dir="ltr">{totalText}</span>
                </>
              )}
            </button>
          </form>
        )}
      </aside>
    </div>
  );
}
