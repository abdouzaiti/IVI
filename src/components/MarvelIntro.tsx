import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play } from "lucide-react";
import type { Locale } from "../data/i18n";

interface IntroPanel {
  id: string;
  gif: string;
  garment: string;
  bg: string;
  ink: string;
  accent: string;
  kickerFr: string;
  kickerAr: string;
  articleFr: string;
  articleAr: string;
  tilt: number;
  shiftX: number;
  flipDir: number;
}

const INTRO_PANELS: IntroPanel[] = [
  {
    id: "abdou",
    gif: "/abdou.gif",
    garment: "/whitefront.png",
    bg: "#0e172a",
    ink: "#f8fafc",
    accent: "#2563eb",
    kickerFr: "ABDOU",
    kickerAr: "عبدو",
    articleFr: "T-shirt Club · Blanc",
    articleAr: "تيشرت النادي · أبيض",
    tilt: -3,
    shiftX: -24,
    flipDir: 1,
  },
  {
    id: "farouk",
    gif: "/farouk.gif",
    garment: "/blackfront.png",
    bg: "#09131c",
    ink: "#f8fafc",
    accent: "#0ea5e9",
    kickerFr: "FAROUK",
    kickerAr: "فاروق",
    articleFr: "T-shirt Club · Noir",
    articleAr: "تيشرت النادي · أسود",
    tilt: 2.5,
    shiftX: 28,
    flipDir: -1,
  },
  {
    id: "moh",
    gif: "/moh.gif",
    garment: "/yellowfront.png",
    bg: "#1f1904",
    ink: "#fefce8",
    accent: "#facc15",
    kickerFr: "MOH",
    kickerAr: "محمد",
    articleFr: "T-shirt Route · Jaune",
    articleAr: "تيشرت الجري · أصفر",
    tilt: -2,
    shiftX: -18,
    flipDir: 1,
  },
  {
    id: "climber",
    gif: "/climber.gif",
    garment: "/redfront.png",
    bg: "#230808",
    ink: "#fef2f2",
    accent: "#dc2626",
    kickerFr: "ESCALADE",
    kickerAr: "التسلق",
    articleFr: "Maillot Marathon · Rouge",
    articleAr: "مايو الماراثون · أحمر",
    tilt: 3,
    shiftX: 16,
    flipDir: -1,
  },
  {
    id: "hiker",
    gif: "/girl-hiker.gif",
    garment: "/jacketfront.png",
    bg: "#101b04",
    ink: "#f7fee7",
    accent: "#84cc16",
    kickerFr: "TRAIL",
    kickerAr: "تريل",
    articleFr: "Coupe-vent · Volt",
    articleAr: "سترة الرياح · فولت",
    tilt: -2.5,
    shiftX: -20,
    flipDir: 1,
  },
  {
    id: "cyclist",
    gif: "/cycle.gif",
    garment: "/yellowfront.png",
    bg: "#1b1403",
    ink: "#fefce8",
    accent: "#eab308",
    kickerFr: "CYCLISME",
    kickerAr: "دراجات",
    articleFr: "Maillot Route · Jaune",
    articleAr: "تيشرت الطريق · أصفر",
    tilt: 2,
    shiftX: 22,
    flipDir: -1,
  },
  {
    id: "khirou",
    gif: "/Khirou.gif",
    garment: "/blackfront.png",
    bg: "#07101f",
    ink: "#f8fafc",
    accent: "#3b82f6",
    kickerFr: "KHIROU",
    kickerAr: "خيرو",
    articleFr: "T-shirt Club · Noir",
    articleAr: "تيشرت النادي · أسود",
    tilt: -1.5,
    shiftX: 0,
    flipDir: 1,
  },
];

// Schedule: 7 bold showcase beats (~320ms each) -> hyper-crescendo rapid flip -> IVI mask pullback -> gleam lockup -> zoom exit
type IntroPhase = "flip" | "mask" | "lockup" | "exit";

const HERO_BEAT_MS = 320;
const HYPER_BEATS_MS = [145, 130, 115, 105, 95, 90, 85];
const MASK_FLIP_MS = 95;
const TOTAL_INTRO_MS = 5900;

interface MarvelIntroProps {
  open: boolean;
  locale: Locale;
  skipLabel: string;
  subtitleLabel: string;
  taglineLabel: string;
  onComplete: () => void;
}

/**
 * Bold geometric athletic "IVI" wordmark geometry shared across both the
 * montage cutout mask and the final solid metallic lockup.
 */
function IviLetterPaths() {
  return (
    <g>
      {/* Left I */}
      <rect x="64" y="22" width="76" height="176" rx="4" />
      {/* Center V — heavy cinematic athletic slab */}
      <polygon points="168,22 252,22 300,144 348,22 432,22 344,198 256,198" />
      {/* Right I */}
      <rect x="460" y="22" width="76" height="176" rx="4" />
    </g>
  );
}

/**
 * Marvel Studios-inspired opening title sequence featuring rapid 3D comic-panel
 * page flips of all IVI athletes wearing the actual shop garments, pulling back
 * into a giant "IVI" letter cutout before a metallic sheen lockup lifts smoothly
 * into the storefront hero.
 */
export function MarvelIntro({
  open,
  locale,
  skipLabel,
  subtitleLabel,
  taglineLabel,
  onComplete,
}: MarvelIntroProps) {
  const isRtl = locale === "ar";
  const [phase, setPhase] = React.useState<IntroPhase>("flip");
  const [panelIdx, setPanelIdx] = React.useState(0);
  const [isHyper, setIsHyper] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const doneRef = React.useRef(false);

  const finish = React.useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onComplete();
  }, [onComplete]);

  // Detect prefers-reduced-motion once
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Lock body scroll while intro plays and reset cleanly when replayed
  React.useEffect(() => {
    if (!open) return;
    doneRef.current = false;
    setPhase(reducedMotion ? "lockup" : "flip");
    setPanelIdx(0);
    setIsHyper(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open, reducedMotion]);

  // Keyboard skip (Escape / Space / Enter)
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, finish]);

  // Master timeline driving the rapid Marvel page-flip montage & logo reveal
  React.useEffect(() => {
    if (!open) return;

    const timers: number[] = [];
    const push = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    if (reducedMotion) {
      push(() => setPhase("exit"), 1150);
      push(finish, 1650);
      return () => timers.forEach((t) => window.clearTimeout(t));
    }

    // Beat 1..7: Crisp showcase flip of every athlete wearing a real shop garment
    let t = HERO_BEAT_MS;
    for (let i = 1; i < INTRO_PANELS.length; i++) {
      const nextIdx = i;
      push(() => setPanelIdx(nextIdx), t);
      t += HERO_BEAT_MS;
    }

    // Hyper-crescendo pass (rapid accelerating comic page-flip burst)
    push(() => setIsHyper(true), t);
    for (let i = 0; i < HYPER_BEATS_MS.length; i++) {
      const nextIdx = (i * 2 + 1) % INTRO_PANELS.length;
      push(() => setPanelIdx(nextIdx), t);
      t += HYPER_BEATS_MS[i];
    }

    // Act II: Pull back into giant solid "IVI" letter cutout with live montage racing inside
    push(() => setPhase("mask"), t);
    let maskElapsed = 0;
    const maskDuration = 1480;
    let step = 0;
    while (maskElapsed < maskDuration) {
      const nextIdx = (step * 3 + 2) % INTRO_PANELS.length;
      push(() => setPanelIdx(nextIdx), t + maskElapsed);
      maskElapsed += MASK_FLIP_MS;
      step++;
    }
    t += maskDuration;

    // Act III: Metallic gleam lockup -> seamless zoom lift into live storefront
    push(() => setPhase("lockup"), t);
    push(() => setPhase("exit"), t + 950);
    push(finish, t + 1500);

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [open, reducedMotion, finish]);

  const panel = INTRO_PANELS[panelIdx] ?? INTRO_PANELS[0];
  const isMaskOrLater = phase === "mask" || phase === "lockup" || phase === "exit";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="ivi-marvel-intro"
          role="dialog"
          aria-modal="true"
          aria-label="IVI Outdoor Sports"
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === "exit" ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: phase === "exit" ? 0.55 : 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#050505] text-white select-none"
        >
          {/* Dynamic crimson/garment cinema wash */}
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-colors duration-200"
            style={{
              background: isMaskOrLater
                ? "radial-gradient(ellipse 85% 75% at 50% 50%, #5c0c0c 0%, #1c0404 52%, #050505 100%)"
                : `radial-gradient(ellipse 80% 70% at 50% 48%, ${panel.accent}55 0%, ${panel.bg} 55%, #050505 100%)`,
            }}
          />

          {/* Subtle analog halftone ink texture & cinema vignette */}
          <div aria-hidden="true" className="ivi-intro-halftone pointer-events-none absolute inset-0 opacity-30" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(0,0,0,0.78)_100%)]"
          />

          {/* ================= ACT I: Rapid 3D Page-Flip Montage ================= */}
          {!isMaskOrLater && (
            <div
              className="relative flex h-full w-full items-center justify-center"
              style={{ perspective: "1350px" }}
            >
              {/* Layered trailing comic pages for authentic flip depth */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[74vh] w-[min(88vw,980px)] border border-white/10 bg-black/35"
                style={{
                  transform: `translateZ(-140px) rotate(${panel.tilt * -1.1}deg) scale(1.04)`,
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[74vh] w-[min(88vw,980px)] border border-white/15 bg-black/45"
                style={{
                  transform: `translateZ(-70px) rotate(${panel.tilt * 0.7}deg) scale(1.015)`,
                }}
              />

              {/* Active flipping athlete + garment splash page */}
              <motion.div
                key={`${panel.id}-${isHyper ? "h" : "s"}-${panelIdx}`}
                initial={{
                  opacity: 0.25,
                  rotateY: panel.flipDir * 52,
                  rotateX: panel.flipDir * -6,
                  scale: isHyper ? 1.18 : 1.09,
                  x: panel.flipDir * 44,
                }}
                animate={{
                  opacity: 1,
                  rotateY: 0,
                  rotateX: 0,
                  scale: 1,
                  x: 0,
                }}
                transition={{
                  duration: isHyper ? 0.09 : 0.24,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative h-[74vh] max-h-[680px] w-[min(90vw,1000px)] overflow-hidden border border-white/25 shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
                style={{
                  background: `linear-gradient(135deg, ${panel.bg} 0%, #09090b 60%, ${panel.accent}45 100%)`,
                  transformStyle: "preserve-3d",
                }}
              >
                {/* Crisp ink speed-lines background */}
                <div
                  aria-hidden="true"
                  className="ivi-intro-speedlines pointer-events-none absolute inset-0 opacity-25"
                />

                {/* Accent slash band across the splash frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 top-0 h-full w-[52%] -skew-x-[18deg] opacity-20"
                  style={{ backgroundColor: panel.accent }}
                />

                {/* Real shop garment PNG towering in offset parallax behind the athlete */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-4 start-[4%] flex w-[50%] items-center justify-center opacity-35 sm:opacity-45"
                >
                  <img
                    src={panel.garment}
                    alt=""
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="h-[88%] w-auto max-w-full object-contain drop-shadow-[0_18px_40px_rgba(0,0,0,0.7)]"
                  />
                </div>

                {/* Real animated athlete GIF wearing the shop garment bursting forward */}
                <div className="pointer-events-none absolute inset-0 flex items-end justify-center sm:justify-end sm:pe-[8%]">
                  <img
                    src={panel.gif}
                    alt=""
                    referrerPolicy="no-referrer"
                    draggable={false}
                    style={{
                      transform: `translateX(${panel.shiftX}px)`,
                    }}
                    className="h-[86%] max-h-[560px] w-auto max-w-[92%] select-none object-contain object-bottom drop-shadow-[0_24px_45px_rgba(0,0,0,0.78)] sm:h-[92%]"
                  />
                </div>

                {/* Clean editorial corner typography (zero pill clutter) */}
                <div className="pointer-events-none absolute inset-x-6 top-6 flex items-start justify-between gap-4 sm:inset-x-8 sm:top-8">
                  <div>
                    <p
                      dir="ltr"
                      className="font-mono text-[11px] font-medium tabular-nums tracking-[0.22em] text-white/70"
                    >
                      {String(panelIdx + 1).padStart(2, "0")} / {String(INTRO_PANELS.length).padStart(2, "0")}
                    </p>
                    <p
                      className={`mt-2 font-display text-5xl font-extrabold leading-[0.88] text-white sm:text-7xl ${
                        isRtl ? "" : "uppercase tracking-[-0.015em]"
                      }`}
                      style={{ textShadow: `0 6px 24px rgba(0,0,0,0.65)` }}
                    >
                      {isRtl ? panel.kickerAr : panel.kickerFr}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="mt-2 h-[3px] w-12 shrink-0 sm:w-16"
                    style={{ backgroundColor: panel.accent }}
                  />
                </div>

                {/* Bottom garment match caption */}
                <div className="pointer-events-none absolute inset-x-6 bottom-6 flex items-end justify-between gap-4 sm:inset-x-8 sm:bottom-8">
                  <div>
                    <p
                      className={`text-[11px] font-semibold text-white/65 ${
                        isRtl ? "" : "uppercase tracking-[0.2em]"
                      }`}
                    >
                      IVI Outdoor Sports
                    </p>
                    <p className="mt-1 text-base font-bold text-white sm:text-xl">
                      {isRtl ? panel.articleAr : panel.articleFr}
                    </p>
                  </div>

                  <div
                    dir="ltr"
                    className="hidden items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-white/80 sm:flex"
                  >
                    <span>2000 DA</span>
                  </div>
                </div>

                {/* Crisp dark cinema ink border frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 border border-white/15"
                />
              </motion.div>

              {/* Brief white film-gate flash on hyper-flip crescendo */}
              {isHyper && (
                <div
                  key={`flash-${panelIdx}`}
                  aria-hidden="true"
                  className="ivi-intro-flash pointer-events-none absolute inset-0 bg-white/15"
                />
              )}
            </div>
          )}

          {/* ================= ACT II & III: Giant "IVI" Cutout Reveal & Metallic Lockup ================= */}
          {isMaskOrLater && (
            <motion.div
              dir="ltr"
              initial={{ scale: reducedMotion ? 1 : 3.25 }}
              animate={{
                scale: phase === "exit" ? 1.18 : 1,
              }}
              transition={{
                duration: phase === "mask" ? 1.4 : 0.65,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative flex h-full w-full items-center justify-center"
            >
              {/* Layer 1: Live rapidly flipping full-bleed athlete montage shining THROUGH the IVI letters */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${panel.accent} 0%, #991b1b 48%, #220404 100%)`,
                }}
              >
                <div className="grid h-full w-full grid-cols-3 gap-0 opacity-95">
                  {[0, 2, 4].map((offset) => {
                    const p = INTRO_PANELS[(panelIdx + offset) % INTRO_PANELS.length];
                    return (
                      <div
                        key={`tile-${offset}`}
                        className="relative flex h-full w-full items-center justify-center overflow-hidden"
                        style={{ backgroundColor: p.bg }}
                      >
                        <img
                          src={p.garment}
                          alt=""
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="absolute h-[115%] w-auto max-w-none object-contain opacity-55"
                        />
                        <img
                          src={p.gif}
                          alt=""
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="relative h-[95%] w-auto max-w-none object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.65)]"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Layer 2: Solid obsidian-crimson cinema matte punching out exact giant "IVI" letters */}
              <svg
                viewBox="-80 -80 760 380"
                preserveAspectRatio="xMidYMid meet"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <mask id="ivi-marvel-cutout" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8600" height="8220">
                    <rect x="-4000" y="-4000" width="8600" height="8220" fill="#ffffff" />
                    <g fill="#000000">
                      <IviLetterPaths />
                    </g>
                  </mask>
                  <linearGradient id="ivi-metallic-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#d4d4d8" />
                    <stop offset="45%" stopColor="#ffffff" />
                    <stop offset="55%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#e4e4e7" />
                  </linearGradient>
                  <clipPath id="ivi-letter-clip">
                    <IviLetterPaths />
                  </clipPath>
                </defs>

                {/* Masked dark surround that lets the vivid flipping montage glow ONLY inside "IVI" */}
                <rect
                  x="-4000"
                  y="-4000"
                  width="8600"
                  height="8220"
                  fill="#050505"
                  mask="url(#ivi-marvel-cutout)"
                />

                {/* Crimson edge glow line framing the cutout letters */}
                <g
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth="2.5"
                  strokeOpacity={phase === "mask" ? 0.85 : 0.35}
                >
                  <IviLetterPaths />
                </g>

                {/* Act III: Solid crisp metallic white IVI fill + sweeping specular gleam */}
                <g
                  fill="url(#ivi-metallic-sheen)"
                  style={{
                    opacity: phase === "lockup" || phase === "exit" ? 1 : 0,
                    transition: "opacity 420ms cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                >
                  <IviLetterPaths />
                </g>

                {(phase === "lockup" || phase === "exit") && (
                  <g clipPath="url(#ivi-letter-clip)">
                    <rect
                      x="-220"
                      y="0"
                      width="170"
                      height="240"
                      fill="#ffffff"
                      opacity="0.78"
                      className="ivi-intro-gleam"
                    />
                  </g>
                )}
              </svg>

              {/* Subtitle lockup sliding up crisply underneath the giant IVI wordmark */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{
                  opacity: phase === "lockup" || phase === "exit" ? 1 : 0,
                  y: phase === "lockup" || phase === "exit" ? 0 : 18,
                }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute inset-x-0 bottom-[16%] z-10 flex flex-col items-center px-6 text-center sm:bottom-[15%]"
              >
                <span aria-hidden="true" className="mb-3.5 h-[2px] w-20 bg-[#dc2626]" />
                <p
                  className={`font-display text-sm font-bold text-white sm:text-base ${
                    isRtl ? "" : "uppercase tracking-[0.46em]"
                  }`}
                >
                  {subtitleLabel}
                </p>
                <p className="mt-1.5 text-xs font-medium text-white/65">
                  {taglineLabel}
                </p>
              </motion.div>
            </motion.div>
          )}

          {/* Subtle bottom cinema progress bar */}
          <div dir="ltr" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
            <div
              className="ivi-intro-progress h-full bg-[#dc2626]"
              style={{
                animationDuration: reducedMotion ? "1.6s" : `${TOTAL_INTRO_MS}ms`,
              }}
            />
          </div>

          {/* Crisp accessible Skip button */}
          <button
            type="button"
            onClick={finish}
            className={`absolute end-5 top-5 z-20 inline-flex h-10 items-center gap-2 rounded-full border border-white/25 bg-black/55 px-5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white hover:text-black cursor-pointer whitespace-nowrap sm:end-8 sm:top-7 ${
              isRtl ? "" : "uppercase tracking-[0.12em]"
            }`}
          >
            <Play className="size-3 fill-current" />
            <span>{skipLabel}</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
