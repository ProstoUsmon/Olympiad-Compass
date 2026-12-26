"use client";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/store";
import { starLines, starPoints, toPath } from "@/lib/girih";

export const SPLASH_KEY = "olympiad-compass:splash";

/**
 * The opening: a compass draws a circle, a straight edge draws the star inside it, and the page opens
 * through the star. Shown once per visit, never when the visitor asks for less motion (the start-up
 * script in the page decides, before the first paint).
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
      }, 740);
    };
    done.current = finish;
    const timer = window.setTimeout(finish, 2800);
    const key = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter" || e.key === " ") && finish();
    window.addEventListener("keydown", key);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(exit);
      window.removeEventListener("keydown", key);
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={el} className="splash" onClick={() => done.current()}>
      <div className="grid items-center justify-items-center gap-x-14 gap-y-8 px-6 sm:grid-cols-[auto_auto] sm:justify-items-start">
        <svg aria-hidden viewBox="-60 -60 120 120" className="size-[min(62vw,46vh,22rem)] overflow-visible">
          <circle className="stroke" pathLength={100} r="50" fill="none" stroke="#fff" strokeWidth="1" transform="rotate(-90)" style={{ animationDuration: "900ms", animationTimingFunction: "cubic-bezier(0.6,0,0.2,1)" }} />
          {/* The compass itself: one leg on the centre, one drawing. */}
          <g className="arm-gone">
            <g className="arm">
              <path d="M0 0 25-34 50 0" fill="none" stroke="#ffb71b" strokeWidth="1.6" strokeLinejoin="round" />
              <circle cx="25" cy="-34" r="2.6" fill="#ffb71b" />
            </g>
          </g>
          <path className="stroke" pathLength={100} d={starLines(8, 3, 50)} fill="none" stroke="#fff" strokeWidth="1.2" style={{ animationDelay: "850ms" }} />
          <g className="fillin"><path d={toPath(starPoints(8, 19, 0.95, -Math.PI / 2))} fill="#ffb71b" /></g>
        </svg>
        <div className="text-center sm:text-left">
          <p className="font-serif text-[clamp(4rem,13vw,10rem)] leading-[0.82] font-extrabold">
            <span className="word block"><span>Olympiad</span></span>
            <span className="word block"><span>Compass</span></span>
          </p>
          <p className="tag mt-5 max-w-[32ch] text-lg text-[#d3dbff]">{s.tagline}</p>
        </div>
      </div>
      <button type="button" className="absolute right-5 bottom-5 min-h-11 border-2 border-white px-5 font-semibold hover:bg-white hover:text-[#1733c4]" onClick={(e) => { e.stopPropagation(); done.current(); }}>
        {s.skip}
      </button>
    </div>
  );
}
