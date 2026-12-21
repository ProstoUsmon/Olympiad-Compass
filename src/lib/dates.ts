/** Date helpers. Every date is an ISO string (YYYY-MM-DD) and all maths is done in UTC. */

const pad = (n: number) => String(n).padStart(2, "0");

/** Today in the visitor's own time zone. */
export function today(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
export const toIso = (d: Date) => d.toISOString().slice(0, 10);
export const iso = (year: number, month: number, day: number) => toIso(new Date(Date.UTC(year, month - 1, day)));
export const lastDay = (year: number, month: number) => iso(year, month + 1, 0);

export function addDays(date: string, days: number): string {
  const d = toDate(date);
  d.setUTCDate(d.getUTCDate() + days);
  return toIso(d);
}

export const daysBetween = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / 86_400_000);

export const yearOf = (d: string) => Number(d.slice(0, 4));
export const monthOf = (d: string) => Number(d.slice(5, 7));
export const dayOf = (d: string) => Number(d.slice(8, 10));

/** 0 = Monday ... 6 = Sunday */
export const weekday = (d: string) => (toDate(d).getUTCDay() + 6) % 7;
export const weekStart = (d: string) => addDays(d, -weekday(d));

/** Birthday anniversary that also works for 29 February. */
function shiftYears(date: string, years: number): string {
  const y = yearOf(date) + years;
  const m = monthOf(date);
  return iso(y, m, Math.min(dayOf(date), dayOf(lastDay(y, m))));
}

const ageFrom = (birth: string, on: string) =>
  yearOf(on) - yearOf(birth) - (on.slice(5) < birth.slice(5) ? 1 : 0);

export interface AgeRange {
  min: number;
  max: number;
}

/**
 * How old will someone be on a given date, when all we know is
 * "they were `age` on `ageAsOf`" and perhaps their birth month?
 * The answer is a range. min === max means we are certain.
 */
export function ageOn(
  person: { age: number; ageAsOf: string; birthMonth: number | null },
  on: string,
): AgeRange {
  let earliest = addDays(shiftYears(person.ageAsOf, -(person.age + 1)), 1);
  let latest = shiftYears(person.ageAsOf, -person.age);

  if (person.birthMonth !== null) {
    const spans: [string, string][] = [];
    for (let y = yearOf(earliest); y <= yearOf(latest); y++) {
      const from = iso(y, person.birthMonth, 1);
      const to = lastDay(y, person.birthMonth);
      const start = from > earliest ? from : earliest;
      const end = to < latest ? to : latest;
      if (start <= end) spans.push([start, end]);
    }
    if (spans.length > 0) {
      earliest = spans[0]![0];
      latest = spans[spans.length - 1]![1];
    }
  }
  return { min: ageFrom(latest, on), max: ageFrom(earliest, on) };
}
