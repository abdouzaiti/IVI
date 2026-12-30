import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Ruler,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { CatalogGarment } from "../data/garments";
import { SITE_COPY, formatLocalizedPrice, type Locale } from "../data/i18n";

interface ProductDetailModalProps {
  item: CatalogGarment | null;
  locale: Locale;
  selectedSize: string;
  isFavorite: boolean;
  onSelectSize: (id: string, size: string) => void;
  onToggleFavorite: (id: string) => void;
  onAddToBag: (item: CatalogGarment) => void;
  onClose: () => void;
}

type GalleryView = "front" | "back" | "side" | "spin";

const SIZE_GUIDE_ROWS = [
  { size: "S", chest: "96–100", length: "69" },
  { size: "M", chest: "102–106", length: "72" },
  { size: "L", chest: "108–112", length: "75" },
  { size: "XL", chest: "114–118", length: "78" },
];

export function ProductDetailModal({
  item,
  locale,
  selectedSize,
  isFavorite,
  onSelectSize,
  onToggleFavorite,
  onAddToBag,
  onClose,
}: ProductDetailModalProps) {
  const copy = SITE_COPY[locale];
  const pdp = copy.pdp;
  const isRtl = locale === "ar";

  const [viewIndex, setViewIndex] = React.useState(0);
  const [zoomed, setZoomed] = React.useState(false);
  const [zoomOrigin, setZoomOrigin] = React.useState({ x: 50, y: 40 });
  const [showSizeGuide, setShowSizeGuide] = React.useState(false);
  const [addedFlash, setAddedFlash] = React.useState(false);
  const [spinDeg, setSpinDeg] = React.useState(0);
  const dragRef = React.useRef({ active: false, startX: 0, startDeg: 0 });
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);

  const views: GalleryView[] = React.useMemo(() => ["front", "back", "side", "spin"], []);

  React.useEffect(() => {
    if (!item) return;
    setViewIndex(0);
    setZoomed(false);
    setShowSizeGuide(false);
    setSpinDeg(0);
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") {
        setViewIndex((v) => (v + 1) % views.length);
      } else if (e.key === "ArrowLeft") {
        setViewIndex((v) => (v - 1 + views.length) % views.length);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [item, onClose, views.length]);

  const handleAdd = () => {
    if (!item || item.stock === 0) return;
    onAddToBag(item);
    setAddedFlash(true);
    window.setTimeout(() => setAddedFlash(false), 1200);
  };

  const imageForView = (g: CatalogGarment, view: GalleryView) => {
    if (view === "back") return g.backImage ?? g.image ?? "";
    if (view === "side") return g.sideImage ?? g.image ?? "";
    return g.image ?? "";
  };

  const labelForView = (view: GalleryView) => {
    if (view === "front") return pdp.angleFront;
    if (view === "back") return pdp.angleBack;
    if (view === "side") return pdp.angleSide;
    return pdp.angleSpin;
  };

  const normStyle = (g: CatalogGarment): React.CSSProperties => ({
    transform: `translateY(${((g.imageOffsetY ?? 0) + 4) * 1.1}%) scale(${(g.imageScale ?? 1) * 1.06})`,
    transformOrigin: "50% 45%",
  });

  const handleZoomMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const activeView = views[viewIndex] ?? "front";

  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={pdp.dialogAria}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-stretch justify-center overflow-y-auto bg-background"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="relative grid min-h-screen w-full bg-background text-foreground md:grid-cols-[minmax(0,1.65fr)_minmax(360px,1fr)]"
          >
            {/* Floating Close Button */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={pdp.closeAria}
              className="fixed end-5 top-5 z-40 inline-flex size-10 items-center justify-center rounded-full bg-background/95 text-foreground shadow-md border border-border backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
            >
              <X className="size-4" />
            </button>

            {/* LEFT 2 COLUMNS: Nike-style Full-Height Split Editorial Gallery */}
            <div className="relative bg-surface md:min-h-screen">
              {/* Zoom Toggle (top-start) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed((z) => !z);
                }}
                aria-pressed={zoomed}
                aria-label={pdp.zoomAria}
                className="absolute start-5 top-5 z-30 inline-flex size-10 items-center justify-center rounded-full bg-[#111111] text-white shadow-md transition-transform hover:scale-105 cursor-pointer"
              >
                {zoomed ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />}
              </button>

              {/* Active Angle Label (top-end of gallery) */}
              <span className="pointer-events-none absolute end-5 top-6 z-20 text-[11px] font-semibold text-muted-foreground ltr:uppercase ltr:tracking-[0.14em]">
                {labelForView(activeView)}
              </span>

              {/* Single Big Studio Gallery View (Active Side OR Interactive 360° Spin) */}
              <div
                onMouseMove={handleZoomMove}
                onMouseLeave={() => zoomed && setZoomOrigin({ x: 50, y: 40 })}
                className={`relative flex min-h-[460px] h-full w-full items-center justify-center overflow-hidden bg-[#ededed] p-8 dark:bg-[#191919] md:min-h-screen md:p-14 ${
                  zoomed ? "cursor-zoom-out" : activeView === "spin" ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
                }`}
                onClick={(e) => {
                  if (activeView === "spin") return;
                  if (!zoomed) {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
                    setZoomOrigin({ x, y });
                  }
                  setZoomed((z) => !z);
                }}
                onPointerDown={(e) => {
                  if (activeView !== "spin" || zoomed) return;
                  dragRef.current = { active: true, startX: e.clientX, startDeg: spinDeg };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (activeView !== "spin" || zoomed || !dragRef.current.active) return;
                  setSpinDeg(dragRef.current.startDeg + (e.clientX - dragRef.current.startX) * 0.7);
                }}
                onPointerUp={() => {
                  dragRef.current.active = false;
                }}
                onPointerCancel={() => {
                  dragRef.current.active = false;
                }}
              >
                {activeView === "spin" ? (
                  <div
                    className="relative flex h-full w-full flex-col items-center justify-center will-change-transform"
                    style={{
                      perspective: "1100px",
                      transformOrigin: zoomed ? `${zoomOrigin.x}% ${zoomOrigin.y}%` : "50% 45%",
                      transform: zoomed ? "scale(2.15)" : "scale(1)",
                      transition: "transform 200ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  >
                    <div
                      className="relative h-[460px] w-full max-w-[380px] md:h-[62vh] md:max-w-[460px] [transform-style:preserve-3d]"
                      style={{ transform: `rotateY(${spinDeg}deg)` }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        draggable={false}
                        referrerPolicy="no-referrer"
                        style={normStyle(item)}
                        className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain [backface-visibility:hidden]"
                      />
                      <img
                        src={item.backImage ?? item.image}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        style={{ ...normStyle(item), transform: `rotateY(180deg) translateY(${((item.imageOffsetY ?? 0) + 4) * 1.1}%) scale(${(item.imageScale ?? 1) * 1.06})` }}
                        className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain [backface-visibility:hidden]"
                      />
                    </div>
                    {!zoomed && (
                      <p className="mt-6 text-xs font-medium text-muted-foreground">{pdp.spinHint}</p>
                    )}
                  </div>
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center will-change-transform"
                    style={{
                      transformOrigin: zoomed ? `${zoomOrigin.x}% ${zoomOrigin.y}%` : "50% 45%",
                      transform: zoomed ? "scale(2.25)" : "scale(1)",
                      transition: zoomed
                        ? "transform 160ms ease-out"
                        : "transform 240ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${item.id}-${activeView}`}
                        initial={{ opacity: 0, x: isRtl ? 24 : -24, rotateY: -10 }}
                        animate={{ opacity: 1, x: 0, rotateY: 0 }}
                        exit={{ opacity: 0, x: isRtl ? -24 : 24, rotateY: 10 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="flex h-full w-full items-center justify-center will-change-transform"
                      >
                        <img
                          src={imageForView(item, activeView)}
                          alt={`${item.name} — ${labelForView(activeView)}`}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          style={normStyle(item)}
                          className="max-h-[480px] w-auto select-none object-contain drop-shadow-[0_28px_46px_rgba(0,0,0,0.14)] md:max-h-[76vh]"
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                )}

                {zoomed && (
                  <div className="pointer-events-none absolute start-18 top-6 z-30 rounded-full bg-black/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                    {pdp.zoomActive}
                  </div>
                )}

                {/* Bottom-start Slide Indicator Pill */}
                <div className="absolute start-5 bottom-5 z-20 flex items-center gap-1.5 rounded-full bg-background/85 px-2.5 py-1.5 backdrop-blur-sm">
                  {views.map((v, i) => (
                    <button
                      key={v}
                      type="button"
                      aria-label={labelForView(v)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoomed(false);
                        setViewIndex(i);
                      }}
                      className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                        i === viewIndex ? "w-5 bg-foreground" : "w-1.5 bg-foreground/30 hover:bg-foreground/60"
                      }`}
                    />
                  ))}
                </div>

                {/* Circular Prev / Next White Arrows (bottom-end) */}
                <div dir="ltr" className="absolute end-5 bottom-5 z-20 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={pdp.prevAria}
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomed(false);
                      setViewIndex((v) => (v - 1 + views.length) % views.length);
                    }}
                    className="inline-flex size-10 items-center justify-center rounded-full bg-background text-foreground shadow-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={pdp.nextAria}
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomed(false);
                      setViewIndex((v) => (v + 1) % views.length);
                    }}
                    className="inline-flex size-10 items-center justify-center rounded-full bg-background text-foreground shadow-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Nike-style Sticky Purchase Module */}
            <div className="flex flex-col gap-6 overflow-y-auto p-6 sm:p-8 md:sticky md:top-0 md:max-h-screen lg:p-12">
              {/* Brand Mark + Title + Price */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="inline-flex h-6 w-12 items-center justify-start overflow-hidden">
                    <img
                      src="/logo.png"
                      alt="IVI Outdoor Sports"
                      referrerPolicy="no-referrer"
                      className="h-full w-full origin-center scale-[2.2] object-contain dark:invert"
                    />
                  </span>
                </div>
                <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl">
                  {item.name}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {copy.categories[item.category]} · {item.fabricOrigin}
                </p>
                <div className="mt-3 flex flex-wrap items-baseline gap-2.5" dir="ltr">
                  <p className="font-mono text-lg font-bold tabular-nums text-foreground">
                    {formatLocalizedPrice(item.price, item.currency ?? "DA", locale)}
                  </p>
                  {(item.discountPercent ?? 0) > 0 && typeof item.sellingPrice === "number" && (
                    <>
                      <span className="font-mono text-sm tabular-nums text-muted-foreground line-through">
                        {formatLocalizedPrice(item.sellingPrice, item.currency ?? "DA", locale)}
                      </span>
                      <span className="bg-red-600 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                        -{item.discountPercent}%
                      </span>
                    </>
                  )}
                </div>
                {typeof item.stock === "number" && (
                  <p
                    className={`mt-2 text-xs font-semibold ${
                      item.stock === 0
                        ? "text-red-600 dark:text-red-400"
                        : item.stock <= 5
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {item.stock === 0
                      ? copy.stock.outOfStock
                      : item.stock <= 5
                        ? copy.stock.lowStock(item.stock)
                        : copy.stock.inStock(item.stock)}
                  </p>
                )}
              </div>

              {/* Angle Thumbnails for ONLY This Selected Article */}
              <div className="flex flex-wrap gap-2">
                {views.map((view, idx) => {
                  const active = idx === viewIndex;
                  return (
                    <button
                      key={view}
                      type="button"
                      onClick={() => {
                        setZoomed(false);
                        setViewIndex(idx);
                      }}
                      aria-label={labelForView(view)}
                      aria-pressed={active}
                      className={`relative flex h-16 w-14 flex-col items-center justify-center overflow-hidden rounded-md bg-surface p-1 transition-all cursor-pointer ${
                        active
                          ? "border-2 border-foreground"
                          : "border border-transparent hover:border-muted-foreground/50"
                      }`}
                    >
                      <img
                        src={imageForView(item, view)}
                        alt={`${item.name} — ${labelForView(view)}`}
                        referrerPolicy="no-referrer"
                        className="h-11 w-full object-contain"
                      />
                      <span className="mt-0.5 text-[9px] font-semibold text-muted-foreground leading-none">
                        {labelForView(view)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Size Picker + Size Guide Toggle */}
              <div>
                <div className="mb-2.5 flex items-center justify-between text-sm">
                  <span className="font-semibold text-foreground">{pdp.selectSize}</span>
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide((s) => !s)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                  >
                    <Ruler className="size-3.5" />
                    <span>{pdp.sizeGuide}</span>
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {item.sizes.map((sz) => {
                    const isSelected = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => onSelectSize(item.id, sz)}
                        aria-pressed={isSelected}
                        className={`h-11 rounded-md font-mono text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? "border-2 border-foreground bg-foreground text-background"
                            : "border border-border bg-background text-foreground hover:border-foreground"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {showSizeGuide && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 rounded-md border border-border bg-surface p-3.5 text-xs">
                        <p className="mb-2 font-semibold text-foreground">{pdp.sizeGuideTitle}</p>
                        <table className="w-full text-start">
                          <thead>
                            <tr className="border-b border-border text-muted-foreground">
                              <th className="py-1 text-start font-medium">{pdp.sizeCol}</th>
                              <th className="py-1 text-start font-medium">{pdp.chestCol}</th>
                              <th className="py-1 text-start font-medium">{pdp.lengthCol}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/60 font-mono tabular-nums">
                            {SIZE_GUIDE_ROWS.map((row) => (
                              <tr key={row.size}>
                                <td className="py-1.5 font-semibold">{row.size}</td>
                                <td className="py-1.5">{row.chest}</td>
                                <td className="py-1.5">{row.length}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Nike Dual Full-Width Pill CTAs */}
              <div className="flex flex-col gap-3">
                <motion.button
                  type="button"
                  whileTap={item.stock === 0 ? undefined : { scale: 0.97 }}
                  disabled={item.stock === 0}
                  onClick={handleAdd}
                  className={`inline-flex h-13 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-opacity ${
                    item.stock === 0
                      ? "bg-muted text-muted-foreground cursor-not-allowed"
                      : "bg-foreground text-background hover:opacity-90 cursor-pointer"
                  }`}
                >
                  {item.stock === 0 ? (
                    <span>{copy.stock.outOfStock}</span>
                  ) : addedFlash ? (
                    <>
                      <Check className="size-4" />
                      <span>{copy.addedToBag}</span>
                    </>
                  ) : (
                    <span>{copy.addToBag}</span>
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onToggleFavorite(item.id)}
                  aria-pressed={isFavorite}
                  className={`inline-flex h-13 w-full items-center justify-center gap-2 rounded-full border px-6 text-sm font-semibold transition-colors cursor-pointer ${
                    isFavorite
                      ? "border-foreground bg-surface text-foreground"
                      : "border-border bg-background text-foreground hover:border-foreground"
                  }`}
                >
                  <span>{isFavorite ? copy.favoriteAdded : copy.favoriteAdd}</span>
                  <Heart
                    className={`size-4 transition-transform ${
                      isFavorite ? "fill-foreground text-foreground scale-110" : ""
                    }`}
                  />
                </motion.button>
              </div>

              <p className="text-center text-xs text-muted-foreground">{pdp.promoNote}</p>

              {/* Delivery Info + Description */}
              <div className="space-y-4 border-t border-border pt-5 text-sm">
                <div className="flex items-start gap-3">
                  <Truck className="mt-0.5 size-4 shrink-0 text-foreground" />
                  <div>
                    <p className="font-semibold text-foreground">{pdp.deliveryTitle}</p>
                    <p className="text-xs text-muted-foreground">{pdp.deliverySub}</p>
                  </div>
                </div>

                <p className="leading-relaxed text-muted-foreground">{item.description}</p>

                {item.details && item.details.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-semibold text-foreground ltr:uppercase ltr:tracking-[0.12em]">
                      {pdp.specsTitle}
                    </p>
                    <ul className="space-y-1.5 text-xs text-muted-foreground">
                      {item.details.map((d) => (
                        <li key={d} className="flex items-center gap-2">
                          <span aria-hidden="true" className="text-foreground">•</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
