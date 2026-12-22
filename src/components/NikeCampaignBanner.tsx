import * as React from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { CatalogGarment } from "../data/garments";
import { formatLocalizedPrice, type Locale, type SiteCopy } from "../data/i18n";

interface NikeCampaignBannerProps {
  items: CatalogGarment[];
  copy: SiteCopy;
  locale: Locale;
  isRtl: boolean;
  onExploreGarment: (id: string) => void;
}

export function NikeCampaignBanner({
  items,
  copy,
  locale,
  isRtl,
  onExploreGarment,
}: NikeCampaignBannerProps) {
  const sectionRef = React.useRef<HTMLElement | null>(null);

  const byId = React.useMemo(() => {
    const map = new Map<string, CatalogGarment>();
    items.forEach((g) => map.set(g.id, g));
    return map;
  }, [items]);

  // Split all 6 articles cleanly into two Nike-style campaign panels (3 per side)
  const leftPieces = React.useMemo(
    () => [
      {
        garment: byId.get("mosta-run-club-tee-black") ?? items[1],
        className:
          "left-[4%] top-[12%] h-[58%] max-h-[380px] z-10 sm:left-[6%] lg:h-[64%]",
        tiltDeg: -7,
        depth: -1.15,
        floatDuration: 6.8,
        floatDelay: 0.2,
      },
      {
        garment: byId.get("mosta-run-club-tee-white") ?? items[0],
        className:
          "right-[4%] top-[12%] h-[58%] max-h-[380px] z-10 sm:right-[6%] lg:h-[64%]",
        tiltDeg: 7,
        depth: -0.9,
        floatDuration: 7.4,
        floatDelay: 0.9,
      },
      {
        garment: byId.get("mosta-run-club-windbreaker-lime") ?? items[5],
        className:
          "inset-x-0 mx-auto w-fit top-[6%] h-[70%] max-h-[470px] z-20 lg:h-[76%]",
        tiltDeg: 0,
        depth: 1,
        floatDuration: 5.8,
        floatDelay: 0,
      },
    ],
    [byId, items],
  );

  const rightPieces = React.useMemo(
    () => [
      {
        garment: byId.get("mosta-run-club-tee-white-pink") ?? items[2],
        className:
          "left-[4%] top-[12%] h-[58%] max-h-[380px] z-10 sm:left-[6%] lg:h-[64%]",
        tiltDeg: -7,
        depth: -0.95,
        floatDuration: 7.1,
        floatDelay: 0.5,
      },
      {
        garment: byId.get("mosta-run-club-tee-yellow") ?? items[4],
        className:
          "right-[4%] top-[12%] h-[58%] max-h-[380px] z-10 sm:right-[6%] lg:h-[64%]",
        tiltDeg: 7,
        depth: -1.1,
        floatDuration: 6.5,
        floatDelay: 1.1,
      },
      {
        garment: byId.get("mosta-run-club-tee-red") ?? items[3],
        className:
          "inset-x-0 mx-auto w-fit top-[6%] h-[70%] max-h-[470px] z-20 lg:h-[76%]",
        tiltDeg: 0,
        depth: 1,
        floatDuration: 6.1,
        floatDelay: 0.3,
      },
    ],
    [byId, items],
  );

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const leftScrollY = useTransform(scrollYProgress, [0, 1], [0, -65]);
  const rightScrollY = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, -32]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 120, damping: 20, mass: 0.4 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 20, mass: 0.4 });

  const leftRotateY = useTransform(springX, [-0.5, 0.5], [-12, 12]);
  const leftRotateX = useTransform(springY, [-0.5, 0.5], [8, -8]);
  const rightRotateY = useTransform(springX, [-0.5, 0.5], [12, -12]);
  const rightRotateX = useTransform(springY, [-0.5, 0.5], [8, -8]);

  const fgShiftXLeft = useTransform(springX, [-0.5, 0.5], [-20, 20]);
  const bgShiftXLeft = useTransform(springX, [-0.5, 0.5], [18, -18]);
  const fgShiftXRight = useTransform(springX, [-0.5, 0.5], [20, -20]);
  const bgShiftXRight = useTransform(springX, [-0.5, 0.5], [-18, 18]);

  const glowX = useTransform(springX, [-0.5, 0.5], ["28%", "72%"]);
  const glowY = useTransform(springY, [-0.5, 0.5], ["24%", "76%"]);
  const spotlight = useMotionTemplate`radial-gradient(620px circle at ${glowX} ${glowY}, rgba(255,255,255,0.16), transparent 65%)`;

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      id="campaign"
      ref={sectionRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="relative w-full overflow-hidden bg-[#0a0a0a] text-white"
      style={{ perspective: "1400px" }}
    >
      {/* 2-Column Edge-to-Edge Split Visual Stage displaying ALL 6 Articles */}
      <div className="relative grid min-h-[640px] w-full grid-cols-1 md:min-h-[86vh] md:grid-cols-2">
        {/* Subtle Top Vignette Scrim so overlaid transparent header stays razor-sharp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-30 h-28"
          style={{
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.18) 60%, transparent 100%)",
          }}
        />

        {/* Left Panel: Carbon Black Studio + Volt Shell, Black & White Tees */}
        <motion.div
          style={{ scale: bgScale }}
          className="relative flex min-h-[420px] items-center justify-center overflow-hidden bg-[#101211] px-6 pb-6 pt-20 md:min-h-[86vh] md:pt-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(80% 70% at 48% 42%, rgba(132,204,22,0.22), rgba(16,18,17,0.42) 54%, #0a0a0a 100%)",
            }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75"
            style={{ background: spotlight }}
          />

          <motion.div
            style={{
              y: leftScrollY,
              rotateY: leftRotateY,
              rotateX: leftRotateX,
              transformStyle: "preserve-3d",
            }}
            className="relative z-10 h-[360px] w-full max-w-[580px] will-change-transform sm:h-[440px] md:h-[78%]"
          >
            {leftPieces.map(({ garment, className, tiltDeg, depth, floatDuration, floatDelay }) => {
              if (!garment) return null;
              const isFront = depth > 0;
              return (
                <motion.button
                  key={garment.id}
                  type="button"
                  onClick={() => onExploreGarment(garment.id)}
                  aria-label={`${garment.name} — ${formatLocalizedPrice(garment.price, garment.currency ?? "DA", locale)}`}
                  style={{
                    x: isFront ? fgShiftXLeft : bgShiftXLeft,
                    transformStyle: "preserve-3d",
                  }}
                  initial={{ opacity: 0, scale: 0.86, y: 36 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 80,
                    damping: 16,
                    delay: isFront ? 0.08 : 0.18 + floatDelay * 0.1,
                  }}
                  className={`group absolute flex cursor-pointer items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${className}`}
                >
                  <motion.img
                    src={garment.image}
                    alt={garment.name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    style={{ rotate: tiltDeg }}
                    animate={{ y: [0, isFront ? -8 : -5, 0] }}
                    transition={{
                      duration: floatDuration,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: floatDelay,
                    }}
                    className={`h-full w-auto select-none object-contain transition-all duration-300 ease-out group-hover:scale-105 group-hover:brightness-110 ${
                      isFront
                        ? "drop-shadow-[0_38px_60px_rgba(0,0,0,0.72)]"
                        : "opacity-90 brightness-[0.88] drop-shadow-[0_26px_42px_rgba(0,0,0,0.62)] group-hover:opacity-100"
                    }`}
                  />
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Right Panel: Slate/Crimson Studio + Red, Yellow & White/Pink Tees */}
        <motion.div
          style={{ scale: bgScale }}
          className="relative flex min-h-[420px] items-center justify-center overflow-hidden bg-[#1a1c1d] px-6 pb-6 pt-10 md:min-h-[86vh] md:pt-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(78% 68% at 52% 44%, rgba(200,30,30,0.26), rgba(24,26,28,0.46) 56%, #0c0d0e 100%)",
            }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-65"
            style={{ background: spotlight }}
          />

          <motion.div
            style={{
              y: rightScrollY,
              rotateY: rightRotateY,
              rotateX: rightRotateX,
              transformStyle: "preserve-3d",
            }}
            className="relative z-10 h-[360px] w-full max-w-[580px] will-change-transform sm:h-[440px] md:h-[78%]"
          >
            {rightPieces.map(({ garment, className, tiltDeg, depth, floatDuration, floatDelay }) => {
              if (!garment) return null;
              const isFront = depth > 0;
              return (
                <motion.button
                  key={garment.id}
                  type="button"
                  onClick={() => onExploreGarment(garment.id)}
                  aria-label={`${garment.name} — ${formatLocalizedPrice(garment.price, garment.currency ?? "DA", locale)}`}
                  style={{
                    x: isFront ? fgShiftXRight : bgShiftXRight,
                    transformStyle: "preserve-3d",
                  }}
                  initial={{ opacity: 0, scale: 0.86, y: 36 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 80,
                    damping: 16,
                    delay: isFront ? 0.14 : 0.24 + floatDelay * 0.1,
                  }}
                  className={`group absolute flex cursor-pointer items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${className}`}
                >
                  <motion.img
                    src={garment.image}
                    alt={garment.name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    style={{ rotate: tiltDeg }}
                    animate={{ y: [0, isFront ? -8 : -5, 0] }}
                    transition={{
                      duration: floatDuration,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: floatDelay,
                    }}
                    className={`h-full w-auto select-none object-contain transition-all duration-300 ease-out group-hover:scale-105 group-hover:brightness-110 ${
                      isFront
                        ? "drop-shadow-[0_38px_60px_rgba(0,0,0,0.72)]"
                        : "opacity-90 brightness-[0.88] drop-shadow-[0_26px_42px_rgba(0,0,0,0.62)] group-hover:opacity-100"
                    }`}
                  />
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Bottom Scrim for WCAG AA Contrast Across Split Seam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[56%]"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.52) 48%, transparent 100%)",
          }}
        />

        {/* Seam-Crossing Giant Brand Logo Badge + Campaign Headline */}
        <motion.div
          style={{ y: textScrollY }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex flex-col items-center px-6 pb-10 text-center md:pb-14"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mb-4 flex items-center gap-3"
          >
            <span className="inline-flex h-8 w-16 items-center justify-center overflow-hidden">
              <img
                src="/logo.png"
                alt="IVI Outdoor Sports"
                referrerPolicy="no-referrer"
                className="h-full w-full origin-center scale-[2.2] object-contain invert"
              />
            </span>
            <span aria-hidden="true" className="text-white/40">·</span>
            <span
              className={`text-xs font-semibold text-white/90 ${
                isRtl ? "" : "uppercase tracking-[0.22em]"
              }`}
            >
              {copy.campaignEyebrow}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
            className={`font-display text-balance font-extrabold text-white ${
              isRtl
                ? "text-4xl leading-[1.12] sm:text-6xl md:text-7xl"
                : "text-5xl uppercase leading-[0.9] tracking-[-0.015em] sm:text-7xl lg:text-[5.5rem]"
            }`}
          >
            <span className="block">{copy.campaignLine1}</span>
            <span className="block">{copy.campaignLine2}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.16 }}
            className="mt-4 max-w-[54ch] text-sm leading-relaxed text-white/85 sm:text-base"
          >
            {copy.campaignSubtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.24 }}
            className="pointer-events-auto mt-6 flex flex-wrap items-center justify-center gap-3"
          >
            <a
              href="#collection"
              className={`inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-bold text-[#111111] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap ${
                isRtl ? "" : "uppercase tracking-[0.06em]"
              }`}
            >
              <span>{copy.campaignCtaPrimary}</span>
              <ArrowDown className="size-3.5" />
            </a>
            <a
              href="#rail"
              className={`inline-flex items-center gap-2 rounded-full border border-white/45 bg-black/35 px-7 py-3 text-xs font-bold text-white backdrop-blur-md transition-all duration-150 hover:border-white hover:bg-black/60 active:scale-[0.98] whitespace-nowrap ${
                isRtl ? "" : "uppercase tracking-[0.06em]"
              }`}
            >
              <span>{copy.campaignCtaSecondary}</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
