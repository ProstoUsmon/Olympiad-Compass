/** Dates, durations and names in the reader's language. Dates are ISO strings (YYYY-MM-DD). */
import { dayOf, monthOf, yearOf } from "@/lib/dates";
import { LANG_INFO, ruPlural, type Lang } from "./core";

const MONTHS: Record<Lang, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ru: ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"],
  uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
};
/** Russian dates need the genitive: 16 июля. */
const RU_OF = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];

export const monthName = (m: number, lang: Lang) => MONTHS[lang][m - 1] ?? "";
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const monthTitle = (m: number, lang: Lang) => cap(monthName(m, lang));

const dayMonth = (d: string, lang: Lang) =>
  lang === "en" ? `${dayOf(d)} ${monthName(monthOf(d), "en")}` : lang === "ru" ? `${dayOf(d)} ${RU_OF[monthOf(d) - 1]}` : `${dayOf(d)}-${monthName(monthOf(d), "uz")}`;

export const formatDate = (d: string, lang: Lang) => (lang === "uz" ? `${dayMonth(d, lang)}, ${yearOf(d)}` : `${dayMonth(d, lang)} ${yearOf(d)}`);

export function formatShort(d: string, lang: Lang): string {
  if (lang === "en") return `${dayOf(d)} ${monthName(monthOf(d), "en").slice(0, 3)}`;
  if (lang === "ru") return `${dayOf(d)} ${RU_OF[monthOf(d) - 1]!.slice(0, 3)}`;
  return `${dayOf(d)}-${monthName(monthOf(d), "uz").slice(0, 3)}`;
}

export function formatRange(start: string, end: string, lang: Lang): string {
  if (start === end) return formatDate(start, lang);
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  const sameYear = yearOf(start) === yearOf(end);
  if (lang === "en") {
    if (sameMonth) return `${dayOf(start)} to ${formatDate(end, lang)}`;
    if (sameYear) return `${dayMonth(start, lang)} to ${formatDate(end, lang)}`;
    return `${formatDate(start, lang)} to ${formatDate(end, lang)}`;
  }
  if (sameMonth) return lang === "ru" ? `${dayOf(start)}–${formatDate(end, lang)}` : `${dayOf(start)}–${formatDate(end, lang)}`;
  if (sameYear) return `${dayMonth(start, lang)} – ${formatDate(end, lang)}`;
  return `${formatDate(start, lang)} – ${formatDate(end, lang)}`;
}

export function formatMonths(from: number, to: number, lang: Lang): string {
  if (from === 1 && to === 12) return { en: "All year", ru: "Круглый год", uz: "Yil bo‘yi" }[lang];
  const a = monthTitle(from, lang);
  if (from === to) return a;
  return lang === "en" ? `${a} to ${monthName(to, lang)}` : `${a}–${monthName(to, lang)}`;
}

export function hours(minutes: number, lang: Lang): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  const u = { en: ["h", "min"], ru: ["ч", "мин"], uz: ["soat", "daq"] }[lang];
  if (h === 0) return `${m} ${u[1]}`;
  return m === 0 ? `${h} ${u[0]}` : `${h} ${u[0]} ${m} ${u[1]}`;
}

export function years(n: number, lang: Lang): string {
  if (lang === "en") return `${n} year${n === 1 ? "" : "s"}`;
  if (lang === "ru") return `${n} ${ruPlural(n, "год", "года", "лет")}`;
  return `${n} yil`;
}

export function days(n: number, lang: Lang): string {
  if (lang === "en") return `${n} day${n === 1 ? "" : "s"}`;
  if (lang === "ru") return `${n} ${ruPlural(n, "день", "дня", "дней")}`;
  return `${n} kun`;
}

export const num = (n: number, lang: Lang) => new Intl.NumberFormat(LANG_INFO[lang].locale).format(n);

/** "3 hours ago" for posts. */
export function ago(ms: number, now: number, lang: Lang): string {
  const s = Math.max(0, Math.round((now - ms) / 1000));
  const units: [number, Intl.RelativeTimeFormatUnit][] = [[60, "second"], [60, "minute"], [24, "hour"], [7, "day"], [4.35, "week"], [12, "month"], [Infinity, "year"]];
  let value = s;
  for (const [size, unit] of units) {
    if (value < size) {
      try {
        return new Intl.RelativeTimeFormat(LANG_INFO[lang].locale, { numeric: "auto" }).format(-Math.floor(value), unit);
      } catch {
        return `${Math.floor(value)} ${unit}`;
      }
    }
    value /= size;
  }
  return "";
}
