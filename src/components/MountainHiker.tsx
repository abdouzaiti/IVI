import * as React from "react";

interface MountainHikerProps {
  onSecretTrigger?: () => void;
}

/**
 * Seamless alpine wave-mountain emerging directly upward from the top edge of
 * the compact dark footer#club band. Starts flat at the exact footer color
 * (#111111 light / #050505 dark), sweeps smoothly upward like a silk wave to a
 * snowy summit, where the girl hiker ascends the left slope and the IVI rope
 * climber braces against the steep right cliff face on an anchored orange rope.
 */
export function MountainHiker({ onSecretTrigger }: MountainHikerProps) {
  const clicksRef = React.useRef<number[]>([]);

  const handleFlagClick = () => {
    if (!onSecretTrigger) return;
    const now = Date.now();
    const recent = clicksRef.current.filter((t) => now - t <= 1600);
    recent.push(now);
    if (recent.length >= 4) {
      clicksRef.current = [];
      onSecretTrigger();
    } else {
      clicksRef.current = recent;
    }
  };

  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-full -mb-px h-[150px] w-full select-none overflow-x-clip sm:h-[185px] lg:h-[220px]"
    >
      {/* Full-width base bridge ensures zero hairline gap on ultrawide screens */}
      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[#111111] dark:bg-[#050505]" />

      {/* Right-aligned shared stage so wave curves, rope anchor, hiker, and climber stay pixel-locked */}
      <div className="pointer-events-none absolute bottom-0 right-0 h-full w-[900px] sm:w-[1180px] lg:w-[1440px]">
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            {/* Distant soft atmospheric wave rising from the black footer */}
            <linearGradient id="ivi-wave-far-light" x1="0%" y1="100%" x2="0%" y2="28%">
              <stop offset="0%" stopColor="#111111" stopOpacity="1" />
              <stop offset="45%" stopColor="#262d38" stopOpacity="0.92" />
              <stop offset="82%" stopColor="#64748b" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="ivi-wave-far-dark" x1="0%" y1="100%" x2="0%" y2="28%">
              <stop offset="0%" stopColor="#050505" stopOpacity="1" />
              <stop offset="45%" stopColor="#1b212c" stopOpacity="0.92" />
              <stop offset="82%" stopColor="#4f5b6e" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#9aa7b8" stopOpacity="0.48" />
            </linearGradient>

            {/* Primary mountain wave: exact footer black -> graphite -> slate -> mist -> pure snow */}
            <linearGradient id="ivi-wave-main-light" x1="0%" y1="100%" x2="0%" y2="14%">
              <stop offset="0%" stopColor="#111111" />
              <stop offset="28%" stopColor="#1d222b" />
              <stop offset="56%" stopColor="#4a5565" />
              <stop offset="78%" stopColor="#a0aec0" />
              <stop offset="92%" stopColor="#e5ebf2" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
            <linearGradient id="ivi-wave-main-dark" x1="0%" y1="100%" x2="0%" y2="14%">
              <stop offset="0%" stopColor="#050505" />
              <stop offset="28%" stopColor="#131820" />
              <stop offset="56%" stopColor="#3e4756" />
              <stop offset="78%" stopColor="#91a0b5" />
              <stop offset="92%" stopColor="#e5ebf2" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>

            {/* Sculpted shadow face along the steep right cliff */}
            <linearGradient id="ivi-wave-shade" x1="0%" y1="100%" x2="0%" y2="16%">
              <stop offset="0%" stopColor="#050505" stopOpacity="0.16" />
              <stop offset="48%" stopColor="#020617" stopOpacity="0.48" />
              <stop offset="85%" stopColor="#64748b" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.22" />
            </linearGradient>

            {/* Delicate snowy crest sheen */}
            <linearGradient id="ivi-wave-crest" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="45%" stopColor="#e2e8f0" stopOpacity="0.48" />
              <stop offset="85%" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.6" />
            </linearGradient>

            {/* Smooth snow cap fade into the upper mountain */}
            <linearGradient id="ivi-wave-snow" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="55%" stopColor="#f1f5f9" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.98" />
            </linearGradient>
          </defs>

          {/* Light-mode wave layers (#111111 seamless footer join) */}
          <g className="dark:hidden">
            <path
              d="M 200,242 L 200,240 C 420,240 580,214 745,192 C 905,170 1020,118 1142,88 C 1222,68 1298,140 1440,214 L 1440,242 Z"
              fill="url(#ivi-wave-far-light)"
            />
            <path
              d="M 160,242 L 160,240 C 400,240 590,224 745,192 C 898,158 1076,68 1206,36 C 1216,78 1222,128 1236,168 C 1262,224 1348,238 1440,238 L 1440,242 Z"
              fill="url(#ivi-wave-main-light)"
            />
          </g>

          {/* Dark-mode wave layers (#050505 seamless footer join) */}
          <g className="hidden dark:block">
            <path
              d="M 200,242 L 200,240 C 420,240 580,214 745,192 C 905,170 1020,118 1142,88 C 1222,68 1298,140 1440,214 L 1440,242 Z"
              fill="url(#ivi-wave-far-dark)"
            />
            <path
              d="M 160,242 L 160,240 C 400,240 590,224 745,192 C 898,158 1076,68 1206,36 C 1216,78 1222,128 1236,168 C 1262,224 1348,238 1440,238 L 1440,242 Z"
              fill="url(#ivi-wave-main-dark)"
            />
          </g>

          {/* Sculpted cliff shadow contour on the steep right face */}
          <path
            d="M 1206,36 C 1216,78 1222,128 1236,168 C 1262,224 1348,238 1440,238 L 1440,242 L 1068,242 C 1118,170 1168,98 1206,36 Z"
            fill="url(#ivi-wave-shade)"
          />

          {/* Soft sculpted snow cap draping over the summit crest */}
          <path
            d="M 1082,86 C 1128,64 1172,44 1206,36 C 1213,56 1217,78 1220,96 C 1196,104 1180,88 1158,98 C 1132,110 1108,94 1082,86 Z"
            fill="url(#ivi-wave-snow)"
          />

          {/* Luminous hairline sweeping along the full climbing wave ridge */}
          <path
            d="M 280,238 C 470,234 625,218 745,192 C 898,158 1076,68 1206,36"
            fill="none"
            stroke="url(#ivi-wave-crest)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Subtle dotted climbing trail hugging the exact curve the girl hiker ascends */}
          <path
            d="M 745,192 C 898,158 1076,68 1206,36"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.48"
            strokeWidth="1.4"
            strokeDasharray="3.5 6"
            strokeLinecap="round"
          />

          {/* Subtle contact shadow right where the climber's boot braces against the rock face */}
          <ellipse cx="1225" cy="148" rx="4.5" ry="9" fill="#020617" opacity="0.32" />

          {/* Continuous orange climbing rope anchored from the summit piton down to the climber */}
          <line
            x1="1206"
            y1="38"
            x2="1244.5"
            y2="93"
            stroke="#c2410c"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <line
            x1="1206"
            y1="38"
            x2="1244.5"
            y2="93"
            stroke="#f97316"
            strokeWidth="0.9"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />

          {/* Steel climbing anchor piton ring at the summit peak */}
          <circle cx="1206" cy="38" r="3" fill="#e2e8f0" stroke="#334155" strokeWidth="1" />

          {/* Minimal volt-lime summit flag matching her IVI windbreaker */}
          <line
            x1="1206"
            y1="36"
            x2="1206"
            y2="10"
            stroke="#cbd5e1"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path d="M 1206,11 L 1228,18 L 1206,25 Z" fill="#84cc16" />
        </svg>

        {/* Discreet hit target locked over the green summit flag (4 quick clicks opens admin plaque) */}
        {onSecretTrigger && (
          <button
            type="button"
            onClick={handleFlagClick}
            aria-label="Summit flag"
            tabIndex={-1}
            className="pointer-events-auto absolute z-30 h-[36px] w-[38px] cursor-default bg-transparent focus:outline-none"
            style={{ left: "83.3%", top: "3.2%" }}
          />
        )}

        {/* Girl hiker locked pixel-accurately onto the sweeping left wave slope */}
        <div
          className="ivi-hiker-climb absolute flex flex-col items-center"
          style={{ transform: "translate(-50%, -92%)" }}
        >
          <img
            src="/girl-hiker.gif"
            alt=""
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-[52px] w-auto -rotate-[4deg] select-none object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.4)] sm:h-[62px] lg:h-[72px]"
          />
          <span className="-mt-[3px] h-[3px] w-8 rounded-full bg-black/50 blur-[2px]" />
        </div>

        {/* IVI rope climber anchored directly onto the summit's orange rope, feet braced against the cliff */}
        <div
          className="absolute h-[40.4%]"
          style={{ left: "86.28%", top: "37.5%", transform: "translate(-34.1%, 0)" }}
        >
          <img
            src="/climber.gif"
            alt=""
            referrerPolicy="no-referrer"
            draggable={false}
            style={{ transformOrigin: "34.1% 0%" }}
            className="ivi-climber-sway h-full w-auto max-w-none select-none object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.38)]"
          />
        </div>
      </div>

      {/* Road cyclist riding naturally right-to-left flush along the top edge of footer#club */}
      <div className="ivi-cyclist-ride absolute bottom-0 left-0 z-10 flex flex-col items-center">
        <img
          src="/cycle.gif"
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          className="h-[58px] w-auto translate-y-[1px] select-none object-contain object-bottom drop-shadow-[0_4px_10px_rgba(0,0,0,0.32)] sm:h-[68px] lg:h-[78px]"
        />
        <span className="-mt-[2px] h-[3px] w-[76%] rounded-full bg-black/50 blur-[2px]" />
      </div>
    </div>
  );
}
