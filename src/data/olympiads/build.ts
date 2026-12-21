/** Small helpers that keep the olympiad records short without hiding any fact. */
import { L, type T } from "@/i18n/core";
import type { CalendarWindow, OQKey, Olympiad, PartKey, Region, Round, RoundKey, WinKey } from "@/lib/types";

export { L };

/** The day sources were read for this release. */
export const CHECKED = "2026-12-21";

export const who = (o: {
  min?: number;
  max?: number;
  cutoff?: [month: number, day: number];
  grades?: [min: number | null, max: number | null];
  noUni?: boolean;
  girls?: boolean;
  notes?: T[];
}): Olympiad["eligibility"] => ({
  ageMin: o.min ?? null,
  ageMax: o.max ?? null,
  cutoff: o.cutoff ? { month: o.cutoff[0], day: o.cutoff[1] } : null,
  gradeMin: o.grades?.[0] ?? null,
  gradeMax: o.grades?.[1] ?? null,
  noUniversity: o.noUni ?? true,
  girlsOnly: o.girls ?? false,
  notes: o.notes ?? [],
});

export const worldwide = (note: T | null = null): Olympiad["access"] => ({ scope: "global", regions: [], countries: [], guests: false, note });

export const inRegions = (regions: Region[], o: { guests?: boolean; countries?: string[]; note?: T } = {}): Olympiad["access"] => ({
  scope: "regional", regions, countries: o.countries ?? [], guests: o.guests ?? false, note: o.note ?? null,
});

export const inCountries = (countries: string[], o: { guests?: boolean; note?: T } = {}): Olympiad["access"] => ({
  scope: "country", regions: [], countries, guests: o.guests ?? false, note: o.note ?? null,
});

export const team = (
  kind: Olympiad["team"]["kind"],
  per: Olympiad["team"]["per"],
  o: { min?: number; max?: number; teams?: number; note?: T } = {},
): Olympiad["team"] => ({ kind, per, min: o.min ?? null, max: o.max ?? null, teams: o.teams ?? null, note: o.note ?? null });

export const win = (kind: CalendarWindow["kind"], label: WinKey | T, startMonth: number, endMonth = startMonth, note: T | null = null): CalendarWindow => ({
  kind, label, startMonth, endMonth, note,
});

/** A round lasting a number of hours, or described in words. */
export const round = (name: RoundKey | T, length: number | T, detail: T): Round => ({
  name,
  hours: typeof length === "number" ? length : null,
  length: typeof length === "number" ? null : length,
  detail,
});

export const split = (parts: Partial<Record<PartKey, number>>): Olympiad["exam"]["weighting"] =>
  Object.entries(parts).map(([part, percent]) => ({ part: part as PartKey, percent: percent! }));

export const ed = (start: string, end: string, place: T, confidence: "official" | "reported", sourceUrl: string) => ({
  start, end, place, confidence, sourceUrl, checkedOn: CHECKED,
});

export const claim = (text: string, sourceUrl: string, sourceType: "official" | "official_copy" | "secondary" = "official") => ({
  claim: text, sourceUrl, sourceType, checkedOn: CHECKED,
});

export const verified = (sourceUrl: string, sourceNotes: string, claims: ReturnType<typeof claim>[], open: (OQKey | T)[] = []): Olympiad["verification"] => ({
  status: "verified", lastVerifiedDate: CHECKED, sourceUrl, urlStatus: "opened", sourceNotes, checkedClaims: claims, openQuestions: open,
});

export const review = (
  sourceUrl: string,
  urlStatus: Olympiad["verification"]["urlStatus"],
  sourceNotes: string,
  claims: ReturnType<typeof claim>[],
  open: (OQKey | T)[],
): Olympiad["verification"] => ({ status: "needs_review", lastVerifiedDate: null, sourceUrl, urlStatus, sourceNotes, checkedClaims: claims, openQuestions: open });

export const outline = (sourceUrl: string, urlStatus: Olympiad["verification"]["urlStatus"], sourceNotes: string, open: (OQKey | T)[], claims: ReturnType<typeof claim>[] = []): Olympiad["verification"] => ({
  status: "unverified_template", lastVerifiedDate: null, sourceUrl, urlStatus, sourceNotes, checkedClaims: claims, openQuestions: open,
});

/* Text used by many records. */
export const PEN = L("Pen, ruler and compasses. No calculators.", "Ручка, линейка и циркуль. Калькуляторы запрещены.", "Ruchka, chizg‘ich va sirkul. Kalkulyator mumkin emas.");
export const CALC = L("Non-programmable calculator.", "Непрограммируемый калькулятор.", "Dasturlanmaydigan kalkulyator.");
export const PC = L("Contest computer. No internet.", "Компьютер организаторов. Без интернета.", "Tashkilotchilar kompyuteri. Internetsiz.");
export const OWN_PC = L("Your own computer at home.", "Свой компьютер дома.", "Uydagi o‘z kompyuteringiz.");
export const PAPER = L("Pen and paper only.", "Только ручка и бумага.", "Faqat ruchka va qog‘oz.");
