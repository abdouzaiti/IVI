import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play } from "lucide-react";
import type { Locale } from "../data/i18n";

interface IntroCharacter {
  id: string;
  gif: string;
  garment: string;
  accent: string;
  bg: string;
  kickerFr: string;
  kickerAr: string;
  articleFr: string;
  articleAr: string;
}

const CHARACTERS: IntroCharacter[] = [
  {
    id: "abdou",
    gif: "/abdou.gif",
    garment: "/whitefront.png",
    accent: "#2563eb",
    bg: "#0b1428",
    kickerFr: "ABDOU",
    kickerAr: "عبدو",
    articleFr: "T-shirt Club · Blanc",
    articleAr: "تيشرت النادي · أبيض",
  },
  {
    id: "farouk",
    gif: "/farouk.gif",
    garment: "/blackfront.png",
    accent: "#0ea5e9",
    bg: "#07141f",
    kickerFr: "FAROUK",
    kickerAr: "فاروق",
    articleFr: "T-shirt Club · Noir",
    articleAr: "تيشرت النادي · أسود",
  },
  {
    id: "moh",
    gif: "/moh.gif",
    garment: "/yellowfront.png",
    accent: "#facc15",
    bg: "#1c1703",
    kickerFr: "MOH",
    kickerAr: "محمد",
    articleFr: "T-shirt Route · Jaune",
    articleAr: "تيشرت الجري · أصفر",
  },
  {
    id: "climber",
    gif: "/climber.gif",
    garment: "/redfront.png",
    accent: "#dc2626",
    bg: "#210606",
    kickerFr: "ESCALADE",
    kickerAr: "التسلق",
    articleFr: "Maillot Marathon · Rouge",
    articleAr: "مايو الماراثون · أحمر",
  },
  {
    id: "hiker",
    gif: "/girl-hiker.gif",
    garment: "/jacketfront.png",
    accent: "#84cc16",
    bg: "#0f1904",
    kickerFr: "TRAIL",
    kickerAr: "تريل",
    articleFr: "Coupe-vent · Volt",
    articleAr: "سترة الرياح · فولت",
  },
  {
    id: "cyclist",
    gif: "/cycle.gif",
    garment: "/yellowfront.png",
    accent: "#eab308",
    bg: "#191303",
    kickerFr: "CYCLISME",
    kickerAr: "دراجات",
    articleFr: "Maillot Route · Jaune",
    articleAr: "تيشرت الطريق · أصفر",
  },
  {
    id: "khirou",
    gif: "/Khirou.gif",
    garment: "/blackfront.png",
    accent: "#3b82f6",
    bg: "#071020",
    kickerFr: "KHIROU",
    kickerAr: "خيرو",
    articleFr: "T-shirt Club · Noir",
    articleAr: "تيشرت النادي · أسود",
  },
];

// Master timeline (ms):
// 1) Squad assembly center-stage (all stay inside frame, stepping smoothly aside around each arriving hero)
// 2) 3D extruded IVI monolith walls fly-through (each wall face carries a live athlete GIF)
// 3) Final giant IVI cutout pullback montage -> metallic sheen lockup -> zoom-through exit
const BEAT_MS = 640;
const WALLS_START = 5450; // ~970ms full 7-hero hold after Khirou arrives at 3840ms
const WALLS_DURATION = 2700;
const MASK_START = WALLS_START + WALLS_DURATION; // 8150ms
const MASK_DURATION = 1850;
const LOCKUP_START = MASK_START + MASK_DURATION; // 10000ms
const EXIT_START = LOCKUP_START + 1150; // 11150ms
const TOTAL_DURATION = EXIT_START + 600; // 11750ms
const MASK_FLIP_MS = 85;

type IntroPhase = "assemble" | "walls" | "mask" | "lockup" | "exit";

interface MarvelIntroProps {
  open: boolean;
  locale: Locale;
  skipLabel: string;
  subtitleLabel: string;
  taglineLabel: string;
  onComplete: () => void;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Computes balanced Avengers-style V-formation slot for hero i when activeIdx heroes have entered. */
function getFormationSlot(index: number, activeIdx: number) {
  const rank = activeIdx - index; // 0 = newest center hero, 1..6 = flanking wings
  if (rank === 0) {
    return { xVw: 0, yVh: 0, scale: 1.06, brightness: 1.05, opacity: 1, zIndex: 100, blur: 0 };
  }
  const side = rank % 2 === 1 ? -1 : 1; // odd -> left, even -> right
  const tier = Math.ceil(rank / 2); // 1 (inner), 2 (mid), 3 (outer)
  const offsets = [0, 12.5, 23.5, 33.5];
  const scales = [1.06, 0.92, 0.81, 0.72];
  const lifts = [0, -1.5, -3.2, -4.8];
  const brightnesses = [1.05, 0.88, 0.76, 0.64];
  const zIndices = [100, 80, 60, 40];

  return {
    xVw: side * (offsets[tier] ?? 33.5),
    yVh: lifts[tier] ?? -4.8,
    scale: scales[tier] ?? 0.72,
    brightness: brightnesses[tier] ?? 0.64,
    opacity: tier === 3 ? 0.88 : tier === 2 ? 0.94 : 1,
    zIndex: zIndices[tier] ?? 40,
    blur: tier === 3 ? 0.6 : 0,
  };
}

/**
 * Bold geometric athletic "IVI" wordmark geometry shared across both the
 * montage cutout mask and the final solid metallic lockup.
 */
function IviLetterPaths() {
  return (
    <g>
      <rect x="64" y="22" width="76" height="176" rx="4" />
      <polygon points="168,22 252,22 300,144 348,22 432,22 344,198 256,198" />
      <rect x="460" y="22" width="76" height="176" rx="4" />
    </g>
  );
}

/**
 * Single 3D monolith wall face displaying an animated athlete textured cleanly
 * into the architectural IVI wall with dramatic crimson lighting.
 */
function WallFace({
  character,
  className = "",
  style,
}: {
  character: IntroCharacter;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`absolute overflow-hidden border border-[#dc2626]/40 ${className}`}
      style={{
        background: `linear-gradient(160deg, ${character.bg} 0%, #09090b 55%, ${character.accent}55 100%)`,
        boxShadow: "inset 0 0 60px rgba(0,0,0,0.75)",
        backfaceVisibility: "hidden",
        ...style,
      }}
    >
      <div
        aria-hidden="true"
        className="ivi-intro-halftone pointer-events-none absolute inset-0 opacity-30"
      />
      <img
        src={character.gif}
        alt=""
        referrerPolicy="no-referrer"
        draggable={false}
        className="absolute bottom-0 left-1/2 h-[92%] w-auto max-w-[115%] -translate-x-1/2 select-none object-contain object-bottom drop-shadow-[0_12px_28px_rgba(0,0,0,0.8)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35"
      />
    </div>
  );
}

/**
 * Three-act Marvel-style opening sequence:
 * 1) Full-cutout athletes rise up one-by-one into center stage while existing heroes smoothly step
 *    aside into a tight symmetrical V-formation — keeping the whole squad together in the frame.
 * 2) Camera flies into giant 3D extruded IVI monolith walls where each wall showcases a live athlete.
 * 3) Dramatic pullback into the giant IVI letter cutout montage, finishing with a metallic sheen lockup.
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
  const [phase, setPhase] = React.useState<IntroPhase>("assemble");
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [squadFull, setSquadFull] = React.useState(false);
  const [maskIdx, setMaskIdx] = React.useState(0);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const doneRef = React.useRef(false);
  const wallCameraRef = React.useRef<HTMLDivElement | null>(null);
  const wallsWrapRef = React.useRef<HTMLDivElement | null>(null);
  const phaseRef = React.useRef<IntroPhase>("assemble");

  const finish = React.useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onComplete();
  }, [onComplete]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    doneRef.current = false;
    phaseRef.current = reducedMotion ? "lockup" : "assemble";
    setPhase(phaseRef.current);
    setActiveIdx(0);
    setSquadFull(false);
    setMaskIdx(0);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open, reducedMotion]);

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

  // Master timeline driving Act I hero assembly, Act II 3D walls fly-through, and Act III IVI reveal
  React.useEffect(() => {
    if (!open) return;

    if (reducedMotion) {
      const t1 = window.setTimeout(() => {
        phaseRef.current = "exit";
        setPhase("exit");
      }, 1150);
      const t2 = window.setTimeout(finish, 1650);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    // Act I: Heroes arrive one by one rising into center while previous heroes step aside in frame
    for (let i = 1; i < CHARACTERS.length; i++) {
      const next = i;
      schedule(() => setActiveIdx(next), i * BEAT_MS);
    }
    schedule(() => setSquadFull(true), CHARACTERS.length * BEAT_MS);

    // Act II: 3D IVI monolith walls camera fly-through
    schedule(() => {
      phaseRef.current = "walls";
      setPhase("walls");
    }, WALLS_START);

    // Act III: Final giant IVI cutout pullback -> metallic lockup -> zoom-through exit
    schedule(() => {
      phaseRef.current = "mask";
      setPhase("mask");
    }, MASK_START);
    schedule(() => {
      phaseRef.current = "lockup";
      setPhase("lockup");
    }, LOCKUP_START);
    schedule(() => {
      phaseRef.current = "exit";
      setPhase("exit");
    }, EXIT_START);
    schedule(finish, TOTAL_DURATION);

    // Smooth 60fps requestAnimationFrame loop solely for the 3D walls camera fly-through & mask montage
    let rafId = 0;
    let lastMaskStep = -1;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;

      if (elapsed >= WALLS_START && elapsed <= MASK_START) {
        const w = clamp01((elapsed - WALLS_START) / WALLS_DURATION);
        const eased = easeInOutCubic(w);
        const cam = wallCameraRef.current;
        const wrap = wallsWrapRef.current;
        if (cam) {
          const rotY = lerp(-24, 0, Math.min(1, eased * 1.15)) + Math.sin(w * Math.PI) * 6;
          const rotX = lerp(12, -1, eased);
          const transZ = lerp(-560, 480, eased);
          cam.style.transform = `translate3d(0, 0, ${transZ.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        }
        if (wrap) {
          const fadeIn = clamp01((elapsed - WALLS_START) / 280);
          const fadeOut = elapsed < MASK_START - 340 ? 1 : clamp01((MASK_START - elapsed) / 340);
          wrap.style.opacity = (fadeIn * fadeOut).toFixed(3);
        }
      }

      if (elapsed >= MASK_START && elapsed < LOCKUP_START) {
        const step = Math.floor((elapsed - MASK_START) / MASK_FLIP_MS);
        if (step !== lastMaskStep) {
          lastMaskStep = step;
          setMaskIdx((step * 3 + 1) % CHARACTERS.length);
        }
      }

      if (elapsed < TOTAL_DURATION) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.cancelAnimationFrame(rafId);
    };
  }, [open, reducedMotion, finish]);

  const activeChar = CHARACTERS[activeIdx] ?? CHARACTERS[0];
  const maskChar = CHARACTERS[maskIdx] ?? CHARACTERS[0];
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
          {/* Open volumetric crimson/garment aura — ZERO flat bars or card frames behind athletes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-colors duration-500"
            style={{
              background: isMaskOrLater
                ? "radial-gradient(ellipse 80% 70% at 50% 50%, #5c0c0c 0%, #190303 52%, #050505 100%)"
                : phase === "walls"
                  ? "radial-gradient(ellipse 85% 75% at 50% 50%, #4b0909 0%, #140303 58%, #050505 100%)"
                  : `radial-gradient(ellipse 72% 65% at 50% 55%, ${activeChar.accent}45 0%, ${activeChar.bg}d6 46%, #050505 90%)`,
            }}
          />

          {/* Subtle cinematic depth vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_34%,rgba(0,0,0,0.88)_100%)]"
          />

          {/* ================= ACT I: Center-Frame Avengers Assembly (All Stay In Frame!) ================= */}
          {phase === "assemble" && (
            <motion.div
              dir="ltr"
              animate={{
                scale: squadFull ? 1.07 : 1,
              }}
              transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            >
              {/* Soft spotlight pool beneath the assembled center squad */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-65 transition-all duration-500"
                style={{
                  background: `radial-gradient(ellipse 58% 42% at 50% 62%, ${activeChar.accent}40 0%, transparent 72%)`,
                }}
              />

              {CHARACTERS.map((char, i) => {
                if (i > activeIdx) return null;
                const slot = getFormationSlot(i, activeIdx);

                return (
                  <motion.div
                    key={char.id}
                    initial={{
                      opacity: 0,
                      x: "0vw",
                      y: "26vh",
                      scale: 0.72,
                      filter: "brightness(0.45) blur(0px)",
                    }}
                    animate={{
                      opacity: slot.opacity,
                      x: `${slot.xVw}vw`,
                      y: `${slot.yVh}vh`,
                      scale: slot.scale,
                      filter: `brightness(${slot.brightness}) blur(${slot.blur}px)`,
                    }}
                    transition={{
                      duration: 0.56,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ zIndex: slot.zIndex }}
                    className="pointer-events-none absolute inset-x-0 bottom-[14vh] flex items-end justify-center sm:bottom-[13vh]"
                  >
                    <img
                      src={char.gif}
                      alt=""
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="h-[46vh] max-h-[460px] w-auto max-w-[66vw] select-none object-contain object-bottom drop-shadow-[0_26px_42px_rgba(0,0,0,0.88)] sm:h-[58vh] sm:max-h-[540px] lg:h-[64vh] lg:max-h-[590px]"
                    />
                  </motion.div>
                );
              })}

              {/* Clean floating unboxed name caption for the hero currently stepping into center */}
              <motion.div
                key={`caption-${squadFull ? "squad" : activeChar.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                dir={isRtl ? "rtl" : "ltr"}
                className="pointer-events-none absolute inset-x-0 bottom-6 z-[120] flex flex-col items-center px-6 text-center sm:bottom-8"
              >
                <p
                  className={`font-display text-3xl font-extrabold leading-none text-white sm:text-5xl ${
                    isRtl ? "" : "uppercase tracking-[0.06em]"
                  }`}
                  style={{ textShadow: "0 4px 24px rgba(0,0,0,0.92)" }}
                >
                  {squadFull
                    ? "IVI · MOSTA RUN CLUB"
                    : isRtl
                      ? activeChar.kickerAr
                      : activeChar.kickerFr}
                </p>
                <p className="mt-1.5 text-xs font-medium text-white/75 sm:text-sm">
                  {squadFull
                    ? subtitleLabel
                    : isRtl
                      ? activeChar.articleAr
                      : activeChar.articleFr}
                </p>
              </motion.div>
            </motion.div>
          )}

          {/* ================= ACT II: 3D Extruded IVI Monolith Walls with Live Characters ================= */}
          {phase === "walls" && (
            <div
              ref={wallsWrapRef}
              dir="ltr"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              style={{ perspective: "1100px", opacity: 0 }}
            >
              <div
                className="relative flex items-center justify-center scale-[0.44] sm:scale-[0.72] lg:scale-[1]"
                style={{ width: 920, height: 380, transformStyle: "preserve-3d" }}
              >
                <div
                  ref={wallCameraRef}
                  className="relative flex h-full w-full items-center justify-between"
                  style={{
                    transformStyle: "preserve-3d",
                    transform: "translate3d(0, 0, -560px) rotateX(12deg) rotateY(-24deg)",
                  }}
                >
                  {/* Left 3D "I" Wall Monolith */}
                  <div
                    className="relative h-[340px] w-[150px]"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <WallFace
                      character={CHARACTERS[0]}
                      className="h-full w-full"
                      style={{ transform: "translateZ(80px)" }}
                    />
                    <WallFace
                      character={CHARACTERS[1]}
                      className="h-full w-[160px]"
                      style={{ right: -80, transform: "rotateY(90deg)" }}
                    />
                    <WallFace
                      character={CHARACTERS[5]}
                      className="h-full w-[160px]"
                      style={{ left: -80, transform: "rotateY(-90deg)" }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute left-0 top-0 h-[160px] w-full border border-[#dc2626]/30 bg-gradient-to-b from-[#1f0606] to-[#08080a]"
                      style={{ transform: "translateY(-80px) rotateX(90deg)" }}
                    />
                  </div>

                  {/* Center 3D "V" Canyon Walls */}
                  <div
                    className="relative flex h-[340px] w-[390px] items-center justify-center"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <div
                      className="absolute left-[18px] top-0 h-[355px] w-[158px]"
                      style={{
                        transformStyle: "preserve-3d",
                        transform: "rotateZ(-17deg) translateZ(10px)",
                      }}
                    >
                      <WallFace
                        character={CHARACTERS[2]}
                        className="h-full w-full"
                        style={{ transform: "translateZ(75px)" }}
                      />
                      <WallFace
                        character={CHARACTERS[4]}
                        className="h-full w-[150px]"
                        style={{ right: -75, transform: "rotateY(90deg)" }}
                      />
                    </div>

                    <div
                      className="absolute right-[18px] top-0 h-[355px] w-[158px]"
                      style={{
                        transformStyle: "preserve-3d",
                        transform: "rotateZ(17deg) translateZ(10px)",
                      }}
                    >
                      <WallFace
                        character={CHARACTERS[3]}
                        className="h-full w-full"
                        style={{ transform: "translateZ(75px)" }}
                      />
                      <WallFace
                        character={CHARACTERS[6]}
                        className="h-full w-[150px]"
                        style={{ left: -75, transform: "rotateY(-90deg)" }}
                      />
                    </div>

                    <div
                      aria-hidden="true"
                      className="absolute bottom-[-6px] h-[220px] w-[2px] bg-gradient-to-t from-[#dc2626] via-[#dc2626]/60 to-transparent"
                      style={{ transform: "translateZ(-120px)" }}
                    />
                  </div>

                  {/* Right 3D "I" Wall Monolith */}
                  <div
                    className="relative h-[340px] w-[150px]"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <WallFace
                      character={CHARACTERS[6]}
                      className="h-full w-full"
                      style={{ transform: "translateZ(80px)" }}
                    />
                    <WallFace
                      character={CHARACTERS[4]}
                      className="h-full w-[160px]"
                      style={{ left: -80, transform: "rotateY(-90deg)" }}
                    />
                    <WallFace
                      character={CHARACTERS[3]}
                      className="h-full w-[160px]"
                      style={{ right: -80, transform: "rotateY(90deg)" }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute left-0 top-0 h-[160px] w-full border border-[#dc2626]/30 bg-gradient-to-b from-[#1f0606] to-[#08080a]"
                      style={{ transform: "translateY(-80px) rotateX(90deg)" }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= ACT III: Final Giant "IVI" Cutout Pullback & Metallic Lockup ================= */}
          {isMaskOrLater && (
            <motion.div
              dir="ltr"
              initial={{ scale: reducedMotion ? 1 : 4.2 }}
              animate={{
                scale: phase === "exit" ? 1.32 : phase === "lockup" ? 1 : 1.03,
              }}
              transition={{
                duration: phase === "mask" ? 1.8 : phase === "lockup" ? 0.35 : 0.6,
                ease: phase === "lockup" ? [0.22, 1, 0.36, 1] : [0.16, 1, 0.3, 1],
              }}
              className="relative flex h-full w-full items-center justify-center"
            >
              {/* Live flipping athlete montage shining THROUGH the giant IVI letters */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${maskChar.accent} 0%, #991b1b 48%, #220404 100%)`,
                }}
              >
                <div className="grid h-full w-full grid-cols-3 gap-0 opacity-95">
                  {[0, 2, 4].map((offset) => {
                    const p = CHARACTERS[(maskIdx + offset) % CHARACTERS.length];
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
                          className="absolute h-[115%] w-auto max-w-none object-contain opacity-45"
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

              {/* Solid obsidian matte punching out crisp giant IVI letters */}
              <svg
                viewBox="-80 -80 760 380"
                preserveAspectRatio="xMidYMid meet"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <mask
                    id="ivi-marvel-cutout"
                    maskUnits="userSpaceOnUse"
                    x="-4000"
                    y="-4000"
                    width="8600"
                    height="8220"
                  >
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

                <rect
                  x="-4000"
                  y="-4000"
                  width="8600"
                  height="8220"
                  fill="#050505"
                  mask="url(#ivi-marvel-cutout)"
                />

                <g
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth={phase === "mask" ? "3.5" : "2"}
                  strokeOpacity={phase === "mask" ? 0.95 : 0.45}
                >
                  <IviLetterPaths />
                </g>

                <g
                  fill="url(#ivi-metallic-sheen)"
                  style={{
                    opacity: phase === "lockup" || phase === "exit" ? 1 : 0,
                    transition: "opacity 320ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <IviLetterPaths />
                </g>

                {(phase === "lockup" || phase === "exit") && (
                  <g clipPath="url(#ivi-letter-clip)">
                    <rect
                      x="-220"
                      y="0"
                      width="190"
                      height="240"
                      fill="#ffffff"
                      opacity="0.88"
                      className="ivi-intro-gleam"
                    />
                    <rect
                      x="-220"
                      y="0"
                      width="80"
                      height="240"
                      fill="#fca5a5"
                      opacity="0.65"
                      className="ivi-intro-gleam-secondary"
                    />
                  </g>
                )}
              </svg>

              {/* Horizontal crimson shockwave flare slicing behind the final wordmark */}
              {(phase === "lockup" || phase === "exit") && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="ivi-intro-flare pointer-events-none absolute inset-x-0 top-1/2 z-[5] h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#dc2626] to-transparent"
                />
              )}

              {/* Final subtitle lockup underneath the giant IVI wordmark */}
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
