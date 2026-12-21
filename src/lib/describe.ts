/** Turns the structured rules of an olympiad into sentences in the reader's language. */
import { countryName } from "@/data/countries";
import { LANG_INFO, pick, type Lang, type T } from "@/i18n/core";
import { dict } from "@/i18n/dicts";
import { formatMonths, monthName } from "@/i18n/format";
import type { CalendarWindow, FunnelPreset, OQKey, Olympiad, PartKey, Round, RoundKey, WinKey } from "./types";

const isKey = <K extends string>(value: K | T): value is K => typeof value === "string";

export const windowLabel = (w: CalendarWindow, lang: Lang) => (isKey<WinKey>(w.label) ? dict(lang).windows[w.label] : pick(w.label, lang));
export const roundName = (r: Round, lang: Lang) => (isKey<RoundKey>(r.name) ? dict(lang).rounds[r.name] : pick(r.name, lang));
export const partName = (p: PartKey, lang: Lang) => dict(lang).parts[p];
export const openQuestion = (q: OQKey | T, lang: Lang) => (isKey<OQKey>(q) ? dict(lang).openQuestions[q] : pick(q, lang));

export function roundLength(r: Round, lang: Lang): string {
  if (r.hours !== null) {
    const h = r.hours;
    const minutes = Math.round(h * 60);
    if (minutes < 60) return { en: `${minutes} min`, ru: `${minutes} мин`, uz: `${minutes} daqiqa` }[lang];
    const whole = Number.isInteger(h) ? String(h) : h.toLocaleString(LANG_INFO[lang].locale, { maximumFractionDigits: 2 });
    return { en: `${whole} h`, ru: `${whole} ч`, uz: `${whole} soat` }[lang];
  }
  return pick(r.length!, lang);
}

/** "Aged 19 or under on 1 July of the contest year. Not yet at university." */
export function ruleText(o: Olympiad, lang: Lang): string {
  const t = dict(lang).engine.rule;
  const e = o.eligibility;
  const parts: string[] = [];
  let age = "";
  if (e.ageMin !== null && e.ageMax !== null) age = e.ageMin === e.ageMax ? t.ageMax(e.ageMax) : t.ageRange(e.ageMin, e.ageMax);
  else if (e.ageMax !== null) age = t.ageMax(e.ageMax);
  else if (e.ageMin !== null) age = t.ageMin(e.ageMin);
  if (age) {
    if (e.cutoff) {
      const day = lang === "en" ? `${e.cutoff.day} ${monthName(e.cutoff.month, "en")}` : lang === "ru" ? `${e.cutoff.day} ${RU_OF[e.cutoff.month - 1]}` : `${e.cutoff.day}-${monthName(e.cutoff.month, "uz")}`;
      age = lang === "uz" ? `${t.onYear(day).replace(/^./, (c) => c.toUpperCase())} ${age.charAt(0).toLowerCase()}${age.slice(1)}` : `${age} ${t.onYear(day)}`;
    }
    parts.push(`${age}.`);
  }
  if (e.gradeMin !== null || e.gradeMax !== null) parts.push(`${t.grades(e.gradeMin, e.gradeMax)}.`);
  if (e.noUniversity && (age || e.gradeMax === null)) parts.push(t.noUni);
  if (e.girlsOnly) parts.push(t.girls);
  if (parts.length === 0) parts.push(t.noLimit);
  return parts.join(" ");
}
const RU_OF = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];

/** Short version for cards and filters: "≤ 19", "16–19", "Grades 8–11". */
export function ageBadge(o: Olympiad, lang: Lang): string | null {
  const e = o.eligibility;
  const c = dict(lang).common;
  if (e.ageMin !== null && e.ageMax !== null) return e.ageMin === e.ageMax ? `${c.age} ≤ ${e.ageMax}` : `${c.age} ${e.ageMin}–${e.ageMax}`;
  if (e.ageMax !== null) return `${c.age} ≤ ${e.ageMax}`;
  if (e.ageMin !== null) return `${c.age} ≥ ${e.ageMin}`;
  if (e.gradeMin !== null || e.gradeMax !== null) return dict(lang).engine.rule.grades(e.gradeMin, e.gradeMax);
  return null;
}

export function teamText(o: Olympiad, lang: Lang): string {
  const t = dict(lang).engine.team;
  const { kind, per, min, max, teams } = o.team;
  const out: string[] = [];
  if (kind === "team" || (kind === "mixed" && per === "team")) {
    if (min !== null && max !== null) out.push(min === max ? t.exactly(max) : t.between(min, max));
    else if (max !== null) out.push(t.upTo(max, t.per.team));
    else out.push(t.team);
  } else if (max !== null && per !== "none") out.push(t.upTo(max, t.per[per]));
  else out.push(kind === "mixed" ? t.mixed : kind === "individual" ? t.individual : t.team);
  if (teams !== null) out.push(t.teams(teams));
  if (o.team.note) out.push(pick(o.team.note, lang));
  return out.join(". ").replace(/\.\./g, ".");
}

export function accessText(o: Olympiad, lang: Lang): string {
  const d = dict(lang);
  const a = o.access;
  let text: string;
  if (a.scope === "global") text = d.engine.access.worldwide;
  else if (a.scope === "country") text = d.engine.access.only(a.countries.map((c) => countryName(c, lang)).join(", "));
  else {
    const names = [...a.regions.map((r) => d.regions[r]), ...a.countries.map((c) => countryName(c, lang))];
    text = d.engine.access.regions(names.join(", "));
  }
  if (a.guests) text += `. ${d.engine.access.guests}`;
  return text;
}

export const registersText = (o: Olympiad, lang: Lang) => {
  const base = dict(lang).registers[o.registersWith];
  return o.registerNote ? `${base}. ${pick(o.registerNote, lang)}` : base;
};

export function funnelSteps(o: Olympiad, lang: Lang): { stage: string; detail: string }[] {
  if (typeof o.funnel === "string") return (dict(lang).funnels[o.funnel as FunnelPreset] ?? []).map(([stage, detail]) => ({ stage, detail }));
  return o.funnel.map((s) => ({ stage: pick(s.stage, lang), detail: pick(s.detail, lang) }));
}

export const seasonText = (w: CalendarWindow, lang: Lang) => formatMonths(w.startMonth, w.endMonth, lang);

/** Name a person would search for: the short name, plus the full name in their language. */
export const fullName = (o: Olympiad, lang: Lang) => pick(o.name, lang);
