/** Languages, translated text and how to pick the right one. No React here. */
export const LANGS = ["en", "ru", "uz"] as const;
export type Lang = (typeof LANGS)[number];

/** A piece of text in all three languages. */
export type T = { en: string; ru: string; uz: string };
export const L = (en: string, ru: string, uz: string): T => ({ en, ru, uz });

export const pick = (text: T | string, lang: Lang): string => (typeof text === "string" ? text : text[lang] || text.en);

export const LANG_INFO: Record<Lang, { native: string; short: string; locale: string }> = {
  en: { native: "English", short: "EN", locale: "en-GB" },
  ru: { native: "Русский", short: "RU", locale: "ru-RU" },
  uz: { native: "O‘zbekcha", short: "UZ", locale: "uz-Latn-UZ" },
};

export const isLang = (value: unknown): value is Lang => typeof value === "string" && (LANGS as readonly string[]).includes(value);

/** First choice: what the visitor picked before. Then the browser's languages. Then English. */
export function detectLang(saved: string | null, browser: readonly string[]): Lang {
  if (isLang(saved)) return saved;
  for (const tag of browser) {
    const base = tag.toLowerCase().split("-")[0];
    if (isLang(base)) return base;
  }
  return "en";
}

/** Russian needs three plural forms: 1 год, 2 года, 5 лет. */
export function ruPlural(n: number, one: string, few: string, many: string): string {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}
