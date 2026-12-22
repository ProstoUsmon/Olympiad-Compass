"use client";
import { useEffect, useRef, useState } from "react";
import { SUBJECTS } from "@/data/subjects";
import { useT } from "@/i18n/store";

export const SPLASH_KEY = "olympiad-compass:splash";
const WORD = "Olympiad Compass";

/* Rounded, because the server and the browser can differ in the last digits of sin and cos. */
const round = (n: number) => Math.round(n * 100) / 100;

/* Stars placed by a fixed rule, so the server and the browser draw the same sky. */
const STARS = Array.from({ length: 46 }, (_, i) => {
  const a = (i * 137.508 * Math.PI) / 180;
  const r = 0.12 + ((i * 37) % 100) / 115;
  return { x: round(50 + Math.cos(a) * r * 50), y: round(46 + Math.sin(a) * r * 46), s: round(0.12 + ((i * 13) % 7) / 28), d: round(((i * 7) % 24) / 10) };
});

/**
 * The opening: a compass draws itself, its needle spins and settles on north, and the
 * name appears. Shown once per visit, never when the visitor asks for less motion
 * (the start-up script in the page decides, before the first paint).
 */
export function Splash() {
  const { t } = useT();
  const s = t.signup;
  const el = useRef<HTMLDivElement>(null);
  const done = useRef<() => void>(() => undefined);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("splash-on")) {
      setGone(true);
      return;
    }
    let closing = false;
    let exit = 0;
    const finish = () => {
      if (closing) return;
      closing = true;
      el.current?.classList.add("out");
      exit = window.setTimeout(() => {
        html.classList.remove("splash-on");
        try {
          sessionStorage.setItem(SPLASH_KEY, "1");
        } catch {
          /* shows again next time */
        }
        setGone(true);
      }, 680);
    };
    done.current = finish;
    const timer = window.setTimeout(finish, 2700);
    const key = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter" || e.key === " ") && finish();
    window.addEventListener("keydown", key);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(exit);
      window.removeEventListener("keydown", key);
    };
  }, []);

  if (gone) return null;
  const step = 360 / SUBJECTS.length;
  return (
    <div ref={el} className="splash" onClick={() => done.current()}>
      <svg aria-hidden className="stars absolute inset-0 size-full" viewBox="0 0 100 92" preserveAspectRatio="xMidYMid slice">
        {STARS.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.s} fill="white" style={{ animationDelay: `${p.d}s` }} />)}
      </svg>
      <div className="relative grid justify-items-center gap-6 px-6 text-center">
        <svg aria-hidden viewBox="0 0 120 120" className="size-[min(46vw,13rem)] overflow-visible">
          <defs>
            <radialGradient id="splash-glow"><stop offset="0" stopColor="#ffd45c" stopOpacity="0.9" /><stop offset="1" stopColor="#ffd45c" stopOpacity="0" /></radialGradient>
          </defs>
          <circle className="glow" cx="60" cy="60" r="30" fill="url(#splash-glow)" />
          <circle className="ring" cx="60" cy="60" r="56" fill="none" stroke="#7aa2ff" strokeWidth="2.5" transform="rotate(-90 60 60)" />
          <circle className="ring2" cx="60" cy="60" r="50" fill="none" stroke="white" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 5" transform="rotate(-90 60 60)" />
          {SUBJECTS.map((sub, i) => {
            const a = ((i * step - 90) * Math.PI) / 180;
            return <circle key={sub.id} className="tick" cx={round(60 + Math.cos(a) * 56)} cy={round(60 + Math.sin(a) * 56)} r="3.2" fill={`hsl(${sub.hue} 85% 68%)`} style={{ animationDelay: `${round(0.55 + i * 0.06)}s` }} />;
          })}
          <text x="60" y="20" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffd45c" className="tick" style={{ animationDelay: "1.5s" }}>N</text>
          <g className="spin">
            <path d="M60 22 67 60H53Z" fill="#ffc83d" />
            <path d="M60 98 67 60H53Z" fill="white" />
            <circle cx="60" cy="60" r="4" fill="#0b1f4d" stroke="white" strokeWidth="1.5" />
          </g>
        </svg>
        <p className="word font-serif text-[clamp(2.1rem,6vw,3.6rem)] leading-none font-semibold tracking-tight">
          {[...WORD].map((ch, i) => <span key={i} style={{ animationDelay: `${round(1.15 + i * 0.035)}s` }}>{ch === " " ? "\u00a0" : ch}</span>)}
        </p>
        <p className="tag max-w-[32ch] text-lg text-white/75">{s.tagline}</p>
      </div>
      <button type="button" className="skip absolute right-5 bottom-5 rounded-full border border-white/30 px-4 py-2 text-sm text-white/85 hover:bg-white/10" onClick={(e) => { e.stopPropagation(); done.current(); }}>
        {s.skip}
      </button>
    </div>
  );
}
