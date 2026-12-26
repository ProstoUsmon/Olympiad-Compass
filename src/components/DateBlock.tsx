"use client";
import { formatMonths, monthTitle } from "@/i18n/format";
import { useT } from "@/i18n/store";
import { nextFinal, upcomingEditions } from "@/lib/calendar";
import { dayOf, monthOf } from "@/lib/dates";
import type { Olympiad } from "@/lib/types";

/** The date as a big number, like on a departure board. Without a known day, only the month. */
export function DateBlock({ o, now }: { o: Olympiad; now: string }) {
  const { lang } = useT();
  const next = upcomingEditions(o, now)[0];
  if (next) {
    const same = next.start.slice(0, 7) === next.end.slice(0, 7);
    const days = next.start === next.end ? `${dayOf(next.start)}` : same ? `${dayOf(next.start)}–${dayOf(next.end)}` : `${dayOf(next.start)}`;
    return (
      <span aria-hidden className="block">
        <span className="board-num num block">{days}</span>
        <span className="block text-sm text-soft">{monthTitle(monthOf(next.start), lang)}</span>
      </span>
    );
  }
  const w = o.calendar.windows.filter((x) => x.kind === "final");
  const all = w.length > 0 && w.every((x) => x.startMonth === 1 && x.endMonth === 12);
  return <span aria-hidden className="board-num block text-soft">{all ? formatMonths(1, 12, lang) : monthTitle(monthOf(nextFinal(o, now).start), lang).slice(0, 3)}</span>;
}
