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

  // All 6 articles arranged symmetrically in ONE seamless panoramic 3D arc
  const lineup = React.useMemo(
    () => [
      {
        garment: byId.get("mosta-run-club-tee-white") ?? items[0],
        posClass:
          "left-[0%] top-[16%] h-[42%] max-h-[300px] sm:left-[2%] sm:top-[14%] sm:h-[52%] sm:max-h-[360px] lg:left-[3%] lg:h-[58%] lg:max-h-[410px]",
        zClass: "z-10",
        tiltDeg: -9,
        layer: "far" as const,
        floatDuration: 7.4,
        floatDelay: 0.9,
      },
      {
        garment: byId.get("mosta-run-club-tee-black") ?? items[1],
        posClass:
          "left-[12%] top-[11%] h-[48%] max-h-[340px] sm:left-[15%] sm:top-[10%] sm:h-[58%] sm:max-h-[410px] lg:left-[17%] lg:h-[65%] lg:max-h-[465px]",
        zClass: "z-20",
        tiltDeg: -5,
        layer: "mid" as const,
        floatDuration: 6.7,
        floatDelay: 0.25,
      },
      {
        garment: byId.get("mosta-run-club-windbreaker-lime") ?? items[5],
        posClass:
          "left-[24%] top-[4%] h-[58%] max-h-[410px] sm:left-[29%] sm:top-[3%] sm:h-[68%] sm:max-h-[480px] lg:left-[31%] lg:h-[74%] lg:max-h-[530px]",
        zClass: "z-30",
        tiltDeg: -2,
        layer: "front" as const,
        floatDuration: 5.9,
        floatDelay: 0,
      },
      {
        garment: byId.get("mosta-run-club-tee-red") ?? items[3],
        posClass:
          "right-[24%] top-[4%] h-[58%] max-h-[410px] sm:right-[29%] sm:top-[3%] sm:h-[68%] sm:max-h-[480px] lg:right-[31%] lg:h-[74%] lg:max-h-[530px]",
        zClass: "z-30",
        tiltDeg: 2,
        layer: "front" as const,
        floatDuration: 6.2,
        floatDelay: 0.35,
      },
      {
        garment: byId.get("mosta-run-club-tee-yellow") ?? items[4],
        posClass:
          "right-[12%] top-[11%] h-[48%] max-h-[340px] sm:right-[15%] sm:top-[10%] sm:h-[58%] sm:max-h-[410px] lg:right-[17%] lg:h-[65%] lg:max-h-[465px]",
        zClass: "z-20",
        tiltDeg: 5,
        layer: "mid" as const,
        floatDuration: 6.5,
        floatDelay: 1.05,
      },
      {
        garment: byId.get("mosta-run-club-tee-white-pink") ?? items[2],
        posClass:
          "right-[0%] top-[16%] h-[42%] max-h-[300px] sm:right-[2%] sm:top-[14%] sm:h-[52%] sm:max-h-[360px] lg:right-[3%] lg:h-[58%] lg:max-h-[410px]",
        zClass: "z-10",
        tiltDeg: 9,
        layer: "far" as const,
        floatDuration: 7.1,
        floatDelay: 0.55,
      },
    ],
    [byId, items],
  );

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const stageScrollY = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 120, damping: 20, mass: 0.4 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 20, mass: 0.4 });

  const stageRotateY = useTransform(springX, [-0.5, 0.5], [-8, 8]);
  const stageRotateX = useTransform(springY, [-0.5, 0.5], [5, -5]);

  const shiftFrontX = useTransform(springX, [-0.5, 0.5], [-20, 20]);
  const shiftMidX = useTransform(springX, [-0.5, 0.5], [10, -10]);
  const shiftFarX = useTransform(springX, [-0.5, 0.5], [24, -24]);

  const glowX = useTransform(springX, [-0.5, 0.5], ["22%", "78%"]);
  const glowY = useTransform(springY, [-0.5, 0.5], ["22%", "74%"]);
  const spotlight = useMotionTemplate`radial-gradient(760px circle at ${glowX} ${glowY}, rgba(255,255,255,0.14), transparent 65%)`;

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
      className="relative flex min-h-[680px] w-full flex-col justify-end overflow-hidden bg-[#0a0a0a] text-white md:min-h-[90vh]"
      style={{ perspective: "1500px" }}
    >
      {/* Unified Edge-to-Edge Atmospheric Studio Backdrop (NO split seam) */}
      <motion.div
        aria-hidden="true"
        style={{ scale: bgScale }}
        className="pointer-events-none absolute inset-0"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(56% 72% at 24% 40%, rgba(132,204,22,0.20), transparent 62%), radial-gradient(56% 72% at 76% 42%, rgba(200,30,30,0.22), transparent 62%), radial-gradient(60% 56% at 50% 34%, rgba(255,255,255,0.09), #0a0a0a 72%)",
          }}
        />
        <motion.div
          className="absolute inset-0 opacity-80"
          style={{ background: spotlight }}
        />
      </motion.div>

      {/* Subtle Top Vignette Scrim so overlaid transparent header stays razor-sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-28"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.18) 60%, transparent 100%)",
        }}
      />

      {/* Single Unified 3D Panoramic Stage Holding ALL 6 Articles */}
      <motion.div
        style={{
          y: stageScrollY,
          rotateY: stageRotateY,
          rotateX: stageRotateX,
          transformStyle: "preserve-3d",
        }}
        className="relative z-10 mx-auto mt-20 h-[370px] w-full max-w-[1440px] px-4 will-change-transform sm:mt-24 sm:h-[460px] md:h-[60vh] md:min-h-[470px] lg:h-[64vh] lg:max-h-[620px]"
      >
        {lineup.map(({ garment, posClass, zClass, tiltDeg, layer, floatDuration, floatDelay }) => {
          if (!garment) return null;
          const xMotion =
            layer === "front" ? shiftFrontX : layer === "mid" ? shiftMidX : shiftFarX;
          const isFront = layer === "front";
          const isMid = layer === "mid";
          return (
            <motion.button
              key={garment.id}
              type="button"
              onClick={() => onExploreGarment(garment.id)}
              aria-label={`${garment.name} — ${formatLocalizedPrice(garment.price, garment.currency ?? "DA", locale)}`}
              style={{
                x: xMotion,
                transformStyle: "preserve-3d",
              }}
              initial={{ opacity: 0, scale: 0.86, y: 36 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 78,
                damping: 16,
                delay: isFront ? 0.06 : isMid ? 0.14 : 0.22,
              }}
              className={`group absolute flex cursor-pointer items-center justify-center transition-[z-index] hover:z-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${posClass} ${zClass}`}
            >
              <motion.img
                src={garment.image}
                alt={garment.name}
                referrerPolicy="no-referrer"
                draggable={false}
                style={{ rotate: tiltDeg }}
                animate={{ y: [0, isFront ? -9 : isMid ? -6 : -4, 0] }}
                transition={{
                  duration: floatDuration,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: floatDelay,
                }}
                className={`h-full w-auto select-none object-contain transition-all duration-300 ease-out group-hover:scale-105 group-hover:brightness-110 ${
                  isFront
                    ? "drop-shadow-[0_38px_62px_rgba(0,0,0,0.75)]"
                    : isMid
                      ? "opacity-95 brightness-[0.92] drop-shadow-[0_28px_46px_rgba(0,0,0,0.66)] group-hover:opacity-100"
                      : "opacity-85 brightness-[0.82] drop-shadow-[0_22px_36px_rgba(0,0,0,0.58)] group-hover:opacity-100"
                }`}
              />
            </motion.button>
          );
        })}
      </motion.div>

      {/* Bottom Scrim for WCAG AA Contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[54%]"
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.58) 48%, transparent 100%)",
        }}
      />

      {/* Centered Brand Lockup + Campaign Headline + Dual Pill CTAs */}
      <motion.div
        style={{ y: textScrollY }}
        className="pointer-events-none relative z-40 -mt-14 flex flex-col items-center px-6 pb-10 text-center sm:-mt-20 md:-mt-28 md:pb-12"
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
    </section>
  );
}
