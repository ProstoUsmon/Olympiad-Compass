"use client";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { formatMonths, formatRange } from "@/i18n/format";
import { nextFinal, upcomingEditions } from "@/lib/calendar";
import type { Olympiad } from "@/lib/types";
import { Tag } from "./ui";

/** The next edition, with an honest label on how sure we are. */
export function EditionDate({ olympiad: o, now, withPlace = false }: { olympiad: Olympiad; now: string; withPlace?: boolean }) {
  const { t, lang } = useT();
  const next = upcomingEditions(o, now)[0];
  if (next)
    return (
      <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="num">{formatRange(next.start, next.end, lang)}</span>
        {withPlace && <span className="text-soft">{pick(next.place, lang)}</span>}
        {next.confidence === "reported" && <Tag tone="ochre">{t.cards.notOfficial}</Tag>}
      </span>
    );
  const w = o.calendar.windows.filter((x) => x.kind === "final").find((x) => Number(nextFinal(o, now).start.slice(5, 7)) === x.startMonth) ?? o.calendar.windows.find((x) => x.kind === "final") ?? o.calendar.windows[0];
  if (!w) return <span>{t.cards.notKnown}</span>;
  const season = formatMonths(w.startMonth, w.endMonth, lang);
  return <span>{w.startMonth === 1 && w.endMonth === 12 ? season : t.cards.usually(season)}</span>;
}
