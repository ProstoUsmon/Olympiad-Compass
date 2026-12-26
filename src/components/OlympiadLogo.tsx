"use client";
import { useState } from "react";
import clsx from "clsx";
import { DARK_LOGOS, LOGOS } from "@/data/logos";
import type { Olympiad } from "@/lib/types";
import { Rosette } from "./Girih";

/** Where the logo files are served from: next to the page in the preview, under the site root otherwise. */
const BASE = process.env.NEXT_PUBLIC_LOGO_BASE ?? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/logos/`;

export const logoUrl = (slug: string) => (LOGOS.has(slug) ? `${BASE}${slug}.webp` : null);

/**
 * The olympiad's real logo, copied from the organiser's site and shipped with the app.
 * Where there is none, or it fails to load, the subject's star with the short name.
 */
export function OlympiadLogo({ o, size = 56, className }: { o: Olympiad; size?: number; className?: string }) {
  const src = logoUrl(o.slug);
  const [failed, setFailed] = useState(false);
  const real = src !== null && !failed;
  const flagship = o.category === "global_flagship";
  const short = o.shortName.length > 7 ? o.shortName.replace(/[^A-Z0-9]/g, "").slice(0, 5) || o.shortName.slice(0, 5) : o.shortName;

  return (
    <span
      aria-hidden
      className={clsx(
        "logo relative inline-grid shrink-0 place-items-center overflow-hidden border",
        flagship ? "border-course" : "border-line",
        real && (DARK_LOGOS.has(o.slug) ? "bg-[#0b1550]" : "bg-white"),
        className,
      )}
      style={{ width: size, height: size }}
    >
      {real ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" draggable={false} className="logo-img size-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <span className="absolute inset-0 grid place-items-center bg-[#1733c4] text-white">
          <Rosette subject={o.primarySubject} className="absolute inset-0 size-full opacity-45 [--spark:transparent]" />
          <span className="relative font-serif leading-none font-extrabold" style={{ fontSize: Math.max(12, size * (short.length > 4 ? 0.3 : 0.4)) }}>{short}</span>
        </span>
      )}
      {flagship && <span className="absolute right-0 bottom-0 size-[16%] bg-gold" />}
    </span>
  );
}
