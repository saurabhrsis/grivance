import React from "react";
import {
  MapPinned, Landmark, Waves, TreePine, Mountain, Castle, Telescope,
  Building2, PawPrint, Citrus, Theater, Compass,
} from "lucide-react";
import { clsx } from "../lib/cn";

const art = {
  "zero-mile": { Icon: Compass, tint: "from-sky-500/35 via-royal-500/20 to-ink-900/80", accent: "text-sky-200" },
  deekshabhoomi: { Icon: Landmark, tint: "from-amber-500/30 via-orange-500/20 to-ink-900/80", accent: "text-amber-200" },
  ambazari: { Icon: Waves, tint: "from-cyan-400/30 via-sky-500/20 to-ink-900/80", accent: "text-cyan-200" },
  zoo: { Icon: TreePine, tint: "from-emerald-500/35 via-green-500/20 to-ink-900/80", accent: "text-emerald-200" },
  ramtek: { Icon: Mountain, tint: "from-orange-500/30 via-amber-500/20 to-ink-900/80", accent: "text-orange-200" },
  khindsi: { Icon: Waves, tint: "from-blue-500/35 via-cyan-500/20 to-ink-900/80", accent: "text-cyan-200" },
  sitabuldi: { Icon: Castle, tint: "from-stone-400/30 via-slate-500/20 to-ink-900/80", accent: "text-stone-200" },
  science: { Icon: Telescope, tint: "from-violet-500/35 via-indigo-500/20 to-ink-900/80", accent: "text-violet-200" },
  vidhan: { Icon: Building2, tint: "from-royal-500/35 via-blue-500/20 to-ink-900/80", accent: "text-blue-200" },
  pench: { Icon: PawPrint, tint: "from-lime-500/30 via-emerald-500/20 to-ink-900/80", accent: "text-lime-200" },
  collector: { Icon: MapPinned, tint: "from-royal-500/35 via-slate-500/20 to-ink-900/80", accent: "text-blue-200" },
  kalidas: { Icon: Theater, tint: "from-fuchsia-500/30 via-rose-500/20 to-ink-900/80", accent: "text-pink-200" },
  orange: { Icon: Citrus, tint: "from-orange-500/35 via-amber-500/20 to-ink-900/80", accent: "text-orange-200" },
  city: { Icon: Building2, tint: "from-royal-500/35 via-cyan-500/20 to-ink-900/80", accent: "text-sky-200" },
  heritage: { Icon: Landmark, tint: "from-amber-500/30 via-rose-500/20 to-ink-900/80", accent: "text-amber-200" },
  forest: { Icon: TreePine, tint: "from-green-500/35 via-lime-500/15 to-ink-900/80", accent: "text-lime-200" },
  lake: { Icon: Waves, tint: "from-cyan-500/35 via-blue-500/20 to-ink-900/80", accent: "text-cyan-200" },
};

/** An original, illustrative card graphic. It is not a documentary image. */
export default function PlaceArtwork({ art: key = "city", title, className, compact = false }) {
  const selected = art[key] || art.city;
  const { Icon } = selected;
  return (
    <div
      role="img"
      aria-label={`${title || "Nagpur district place"} — original illustration, not a photograph`}
      className={clsx("relative isolate flex min-h-36 items-center justify-center overflow-hidden bg-ink-950", className)}
    >
      <div className={clsx("absolute inset-0 bg-linear-to-br", selected.tint)} />
      <svg aria-hidden="true" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full opacity-70">
        <circle cx="475" cy="62" r="42" fill="currentColor" className={selected.accent} opacity=".35" />
        <path d="M0 205 92 138l58 39 77-83 69 77 68-54 89 80 58-40 89 48v75H0Z" fill="#0b1933" opacity=".55" />
        <path d="M0 224c88-18 140-14 216 3s147 17 228-2 108-20 156-8v43H0Z" fill="#050b19" opacity=".6" />
        <circle cx="115" cy="58" r="3" fill="#fff" opacity=".65" />
        <circle cx="188" cy="43" r="2" fill="#fff" opacity=".45" />
        <circle cx="392" cy="104" r="2.5" fill="#fff" opacity=".55" />
      </svg>
      <div className="relative z-10 flex max-w-full flex-col items-center px-4 text-center">
        <span className={clsx("flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white shadow-soft backdrop-blur", compact ? "h-12 w-12" : "h-16 w-16")}>
          <Icon size={compact ? 24 : 32} strokeWidth={1.55} />
        </span>
        {title && <span className={clsx("mt-3 max-w-full font-semibold text-white", compact ? "text-sm" : "text-base")}>{title}</span>}
        {!compact && <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.15em] text-white/65">Illustration · not a photo</span>}
      </div>
    </div>
  );
}
