import type { CalendarWindow, Edition, Olympiad } from "./types";
import { addDays, daysBetween, iso, lastDay, monthOf, yearOf } from "./dates";

export interface WindowDates {
  start: string;
  end: string;
}

/** Turns "October to February" into real dates for the season that starts in `year`. */
export function windowIn(w: Pick<CalendarWindow, "startMonth" | "endMonth">, year: number): WindowDates {
  const endYear = w.endMonth < w.startMonth ? year + 1 : year;
  return { start: iso(year, w.startMonth, 1), end: lastDay(endYear, w.endMonth) };
}

const isYearRound = (w: CalendarWindow) => w.startMonth === 1 && w.endMonth === 12;

/** The next time a window comes round. A window past its midpoint counts as gone. */
export function nextWindow(w: CalendarWindow, now: string): WindowDates {
  if (isYearRound(w)) return { start: now, end: iso(yearOf(now), 12, 31) };
  for (let y = yearOf(now) - 1; ; y++) {
    const dates = windowIn(w, y);
    const middle = addDays(dates.start, Math.floor(daysBetween(dates.start, dates.end) / 2));
    if (middle >= now) return dates;
  }
}

export const upcomingEditions = (o: Olympiad, now: string): Edition[] =>
  o.calendar.editions.filter((e) => e.end >= now).sort((a, b) => a.start.localeCompare(b.start));

export const pastEditions = (o: Olympiad, now: string): Edition[] =>
  o.calendar.editions.filter((e) => e.end < now).sort((a, b) => b.start.localeCompare(a.start));

/** When the next edition is decided: a known date if there is one, otherwise the usual season. */
export function nextFinal(o: Olympiad, now: string): WindowDates {
  const dated = upcomingEditions(o, now)[0];
  if (dated) return { start: dated.start, end: dated.end };
  const finals = o.calendar.windows.filter((w) => w.kind === "final");
  const pool = finals.length > 0 ? finals : o.calendar.windows;
  return pool.map((w) => nextWindow(w, now)).sort((a, b) => a.start.localeCompare(b.start))[0]!;
}

/**
 * The first edition a newcomer can really reach. If entry for this season has
 * already closed, that is the final after the next time entry opens.
 */
export function firstReachableYear(o: Olympiad, now: string): { year: number; seasonUnderWay: boolean } {
  const next = nextFinal(o, now);
  const entry = o.calendar.windows.find((w) => w.kind === "registration") ?? o.calendar.windows.find((w) => w.kind === "qualifier");
  const year = yearOf(next.start);
  if (!entry || isYearRound(entry)) return { year, seasonUnderWay: false };
  const opens = nextWindow(entry, now);
  return opens.start <= next.start ? { year, seasonUnderWay: false } : { year: year + 1, seasonUnderWay: true };
}

/** The date on which age is measured for the edition held in `year`. */
export function ageCutoff(o: Olympiad, year: number): string {
  const c = o.eligibility.cutoff;
  if (c) return iso(year, c.month, c.day);
  const final = o.calendar.windows.find((w) => w.kind === "final");
  return iso(year, final?.startMonth ?? 7, 1);
}

export const inSeason = (w: CalendarWindow, now: string) => {
  const m = monthOf(now);
  return w.startMonth <= w.endMonth ? m >= w.startMonth && m <= w.endMonth : m >= w.startMonth || m <= w.endMonth;
};
