"use client";
import { useState } from "react";
import clsx from "clsx";
import { getSubject } from "@/data/subjects";
import { DARK_LOGOS, LOGOS } from "@/data/logos";
import type { Olympiad } from "@/lib/types";
import { SubjectIcon } from "./SubjectIcon";

/** Where the logo files are served from: next to the page in the preview, under the site root otherwise. */
const BASE = process.env.NEXT_PUBLIC_LOGO_BASE ?? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/logos/`;

export const logoUrl = (slug: string) => (LOGOS.has(slug) ? `${BASE}${slug}.webp` : null);

/**
 * The olympiad's real logo, copied from the organiser's site and shipped with the app.
 * Where there is none, or it fails to load, a drawn emblem in the subject's colour.
 */
export function OlympiadLogo({ o, size = 56, className }: { o: Olympiad; size?: number; className?: string }) {
  const src = logoUrl(o.slug);
  const [failed, setFailed] = useState(false);
  const real = src !== null && !failed;
  const hue = getSubject(o.primarySubject).hue;
  const flagship = o.category === "global_flagship";
  const short = o.shortName.length > 7 ? o.shortName.replace(/[^A-Z0-9]/g, "").slice(0, 5) || o.shortName.slice(0, 5) : o.shortName;

  return (
    <span
      aria-hidden
      className={clsx(
        "logo relative inline-grid shrink-0 place-items-center overflow-hidden rounded-[22%] border",
        flagship ? "border-course" : "border-line",
        real && (DARK_LOGOS.has(o.slug) ? "bg-[#0f1d3a]" : "bg-white"),
        className,
      )}
      style={{ width: size, height: size, ["--hue" as string]: hue }}
    >
      {real ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" draggable={false} className="logo-img size-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <span className="logo-emblem absolute inset-0 grid place-items-center">
          <svg viewBox="0 0 64 64" className="absolute inset-0 size-full opacity-60">
            <path d="M-4 46C14 38 22 54 40 46S58 30 70 34" className="logo-line" fill="none" strokeWidth="1.2" />
            <path d="M-4 54C14 46 24 62 42 54S60 40 70 44" className="logo-line" fill="none" strokeWidth="1.2" />
          </svg>
          <SubjectIcon id={o.primarySubject} className="logo-icon absolute top-[12%] left-[12%] size-[30%]" />
          <span className="logo-text relative mt-[22%] font-sans leading-none font-bold tracking-tight" style={{ fontSize: Math.max(9, size * (short.length > 4 ? 0.2 : 0.26)) }}>
            {short}
          </span>
        </span>
      )}
      <span className="logo-glint pointer-events-none absolute inset-0" />
      {flagship && <span className="absolute right-[6%] bottom-[6%] size-[14%] rounded-full bg-gold ring-2 ring-paper" />}
    </span>
  );
}
