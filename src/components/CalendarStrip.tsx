"use client";
import clsx from "clsx";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { formatMonths, monthTitle } from "@/i18n/format";
import { monthOf } from "@/lib/dates";
import { windowLabel } from "@/lib/describe";
import type { CalendarWindow } from "@/lib/types";

const COLOURS: Record<CalendarWindow["kind"], string> = { registration: "bg-land", qualifier: "bg-contour", camp: "bg-water", final: "bg-course" };

/** The usual year of a contest. A window that crosses New Year is drawn in two pieces. */
export function CalendarStrip({ windows, now }: { windows: CalendarWindow[]; now: string }) {
  const { lang } = useT();
  const month = monthOf(now);
  return (
    <div>
      <div aria-hidden className="num grid grid-cols-12 text-center text-sm text-soft sm:ml-56">
        {Array.from({ length: 12 }, (_, i) => {
          const m = monthTitle(i + 1, lang);
          return <span key={i} className={clsx(i + 1 === month && "font-semibold text-ink")}>{m.slice(0, 1)}<span className="max-lg:hidden">{m.slice(1, 3)}</span></span>;
        })}
      </div>
      <ul className="mt-2">
        {windows.map((w, n) => {
          const pieces = w.startMonth <= w.endMonth ? [[w.startMonth, w.endMonth]] : [[w.startMonth, 12], [1, w.endMonth]];
          return (
            <li key={n} className="gap-x-4 border-t border-line py-2.5 sm:grid sm:grid-cols-[13rem_minmax(0,1fr)] sm:items-center">
              <p className="leading-snug">
                {windowLabel(w, lang)}
                <span className="block text-sm text-soft">{formatMonths(w.startMonth, w.endMonth, lang)}{w.note && `. ${pick(w.note, lang)}`}</span>
              </p>
              <div aria-hidden className="relative mt-2 h-3 rounded-full bg-wash sm:mt-0">
                <span className="absolute inset-y-[-3px] w-0.5 rounded bg-ink/60" style={{ left: `${((month - 0.5) / 12) * 100}%` }} />
                {pieces.map(([from, to]) => (
                  <span key={from} className={clsx("grow-x absolute inset-y-0 rounded-full", COLOURS[w.kind])} style={{ left: `${((from! - 1) / 12) * 100}%`, width: `${((to! - from! + 1) / 12) * 100}%`, animationDelay: `${n * 90}ms` }} />
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
