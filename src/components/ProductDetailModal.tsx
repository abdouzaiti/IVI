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
  allItems: CatalogGarment[];
  locale: Locale;
  selectedSize: string;
  isFavorite: boolean;
  onSelectSize: (id: string, size: string) => void;
  onSelectColorway: (id: string) => void;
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
  allItems,
  locale,
  selectedSize,
  isFavorite,
  onSelectSize,
  onSelectColorway,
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
    if (!item) return;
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
  const secondaryView: GalleryView = activeView === "front" ? "back" : activeView === "back" ? "side" : "front";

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
          className="fixed inset-0 z-50 flex items-stretch justify-center overflow-y-auto bg-black/55 backdrop-blur-sm md:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="relative grid w-full max-w-[1380px] bg-background text-foreground shadow-2xl md:my-auto md:grid-cols-[minmax(0,1.65fr)_minmax(340px,1fr)] md:overflow-hidden"
          >
            {/* Floating Close Button */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={pdp.closeAria}
              className="absolute end-4 top-4 z-40 inline-flex size-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-md backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
            >
              <X className="size-4" />
            </button>

            {/* LEFT 2 COLUMNS: Nike-style Split Editorial Gallery */}
            <div className="relative grid grid-cols-1 bg-surface md:min-h-[680px] md:grid-cols-2">
              {/* Zoom Toggle (top-start like Nike screenshot) */}
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-pressed={zoomed}
                aria-label={pdp.zoomAria}
                className="absolute start-4 top-4 z-30 inline-flex size-10 items-center justify-center rounded-full bg-[#111111] text-white shadow-md transition-transform hover:scale-105 cursor-pointer"
              >
                {zoomed ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />}
              </button>

              {/* Panel 1: Active Angle OR Interactive 360° Drag-to-Spin */}
              <div
                onMouseMove={handleZoomMove}
                onMouseLeave={() => zoomed && setZoomOrigin({ x: 50, y: 40 })}
                className={`relative flex min-h-[380px] items-center justify-center overflow-hidden bg-[#ededed] p-8 dark:bg-[#191919] md:min-h-full ${
                  zoomed ? "cursor-zoom-out" : activeView === "spin" ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
                }`}
                onClick={() => activeView !== "spin" && setZoomed((z) => !z)}
                onPointerDown={(e) => {
                  if (activeView !== "spin") return;
                  dragRef.current = { active: true, startX: e.clientX, startDeg: spinDeg };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (activeView !== "spin" || !dragRef.current.active) return;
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
                  <div className="relative flex h-full w-full flex-col items-center justify-center" style={{ perspective: "1100px" }}>
                    <div
                      className="relative h-[400px] w-full max-w-[300px] [transform-style:preserve-3d]"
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
                    <p className="mt-4 text-xs font-medium text-muted-foreground">{pdp.spinHint}</p>
                  </div>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={`${item.id}-${activeView}`}
                      src={imageForView(item, activeView)}
                      alt={`${item.name} — ${labelForView(activeView)}`}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      initial={{ opacity: 0, x: isRtl ? 20 : -20, rotateY: -12 }}
                      animate={{ opacity: 1, x: 0, rotateY: 0 }}
                      exit={{ opacity: 0, x: isRtl ? -20 : 20, rotateY: 12 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        ...normStyle(item),
                        transformOrigin: zoomed ? `${zoomOrigin.x}% ${zoomOrigin.y}%` : "50% 45%",
                        transform: zoomed
                          ? `scale(${(item.imageScale ?? 1) * 1.85})`
                          : normStyle(item).transform,
                      }}
                      className="max-h-[480px] w-auto select-none object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.12)] will-change-transform md:max-h-[560px]"
                    />
                  </AnimatePresence>
                )}

                {zoomed && (
                  <div className="pointer-events-none absolute start-16 top-5 z-30 rounded-full bg-black/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                    {pdp.zoomActive}
                  </div>
                )}

                {/* Bottom-start Slide Indicator Pill (Nike screenshot exact detail) */}
                <div className="absolute start-4 bottom-4 z-20 flex items-center gap-1.5 rounded-full bg-background/85 px-2.5 py-1.5 backdrop-blur-sm">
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
              </div>

              {/* Panel 2: Complementary Studio View */}
              <div className="relative hidden items-center justify-center overflow-hidden bg-surface p-8 md:flex md:border-s md:border-background">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`${item.id}-${secondaryView}-sec`}
                    src={imageForView(item, secondaryView)}
                    alt={`${item.name} — ${labelForView(secondaryView)}`}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -12 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    style={normStyle(item)}
                    className="max-h-[560px] w-auto select-none object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.1)] will-change-transform"
                  />
                </AnimatePresence>

                <span className="absolute start-4 top-4 text-[11px] font-semibold text-muted-foreground ltr:uppercase ltr:tracking-[0.14em]">
                  {labelForView(secondaryView)}
                </span>

                {/* Circular Prev / Next White Arrows (Nike screenshot exact detail) */}
                <div dir="ltr" className="absolute end-5 bottom-5 z-20 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={pdp.prevAria}
                    onClick={() => {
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
                    onClick={() => {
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
            <div className="flex max-h-[85vh] flex-col gap-6 overflow-y-auto p-6 sm:p-8 lg:p-10">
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
                <p dir="ltr" className="mt-3 font-mono text-lg font-bold tabular-nums text-foreground">
                  {formatLocalizedPrice(item.price, item.currency ?? "DA", locale)}
                </p>
              </div>

              {/* Real PNG Thumbnail Colorway Switcher (Nike screenshot exact detail) */}
              <div>
                <p className="mb-2.5 text-xs font-medium text-muted-foreground">
                  {pdp.colorwaysLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {allItems.map((variant) => {
                    const active = variant.id === item.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => onSelectColorway(variant.id)}
                        aria-label={variant.name}
                        aria-pressed={active}
                        className={`relative flex size-14 items-center justify-center overflow-hidden rounded-md bg-surface p-1 transition-all cursor-pointer ${
                          active
                            ? "border-2 border-foreground"
                            : "border border-transparent hover:border-muted-foreground/50"
                        }`}
                      >
                        <img
                          src={variant.image}
                          alt={variant.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain"
                        />
                      </button>
                    );
                  })}
                </div>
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
                  whileTap={{ scale: 0.97 }}
                  onClick={handleAdd}
                  className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-opacity hover:opacity-90 cursor-pointer"
                >
                  {addedFlash ? (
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
