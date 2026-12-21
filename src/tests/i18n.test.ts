import { describe, expect, it } from "vitest";
import { DICTS } from "@/i18n/dicts";
import { OLYMPIADS } from "@/data/olympiads";
import { SUBJECTS } from "@/data/subjects";
import { PROBLEMS } from "@/data/problems";
import { roundName, windowLabel } from "@/lib/describe";

const CYRILLIC = /[\u0400-\u04FF]/;
const LANGS = ["en", "ru", "uz"] as const;

/** Every string inside a value, with a readable path for failures. Functions are skipped. */
function strings(value: unknown, path = ""): Array<[string, string]> {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  return [];
}

type Text = { en: string; ru: string; uz: string };

/** Every {en, ru, uz} text inside a value. */
function texts(value: unknown, path = ""): Array<[string, Text]> {
  if (!value || typeof value !== "object") return [];
  if (Array.isArray(value)) return value.flatMap((v, i) => texts(v, `${path}[${i}]`));
  const o = value as Record<string, unknown>;
  const keys = Object.keys(o);
  if (keys.length === 3 && LANGS.every((l) => typeof o[l] === "string")) return [[path, o as Text]];
  return Object.entries(o).flatMap(([k, v]) => texts(v, path ? `${path}.${k}` : k));
}

describe("interface text", () => {
  it("has the same keys in all three languages", () => {
    const keys = (d: unknown) => strings(d).map(([p]) => p.replace(/\[\d+\]/g, "[]")).sort();
    expect([...new Set(keys(DICTS.ru))]).toEqual([...new Set(keys(DICTS.en))]);
    expect([...new Set(keys(DICTS.uz))]).toEqual([...new Set(keys(DICTS.en))]);
  });

  it("has no empty strings", () => {
    // Left empty on purpose: no suffix after a team size, and the logo row of the compare table has no heading.
    const meant = new Set(["engine.team.per.none", "compare.rows.logo"]);
    for (const lang of LANGS) {
      const empty = strings(DICTS[lang]).filter(([p, s]) => s.trim() === "" && !meant.has(p)).map(([p]) => p);
      expect(empty, lang).toEqual([]);
    }
  });

  it("writes Uzbek in Latin letters and Russian in Cyrillic", () => {
    expect(strings(DICTS.uz).filter(([, s]) => CYRILLIC.test(s)).map(([p]) => p)).toEqual([]);
    const sentences = strings(DICTS.ru).filter(([, s]) => s.split(" ").length > 3);
    expect(sentences.length).toBeGreaterThan(100);
    expect(sentences.filter(([, s]) => !CYRILLIC.test(s)).map(([p]) => p)).toEqual([]);
  });
});

describe("data text", () => {
  const all = [...texts(OLYMPIADS, "olympiads"), ...texts(SUBJECTS, "subjects"), ...texts(PROBLEMS, "problems")];

  it("translates every olympiad, subject and problem text", () => {
    expect(all.length).toBeGreaterThan(500);
    const empty = all.filter(([, t]) => LANGS.some((l) => t[l].trim() === "")).map(([p]) => p);
    expect(empty).toEqual([]);
  });

  it("keeps Uzbek in Latin letters and translates Russian sentences", () => {
    expect(all.filter(([, t]) => CYRILLIC.test(t.uz)).map(([p]) => p)).toEqual([]);
    const untranslated = all.filter(([, t]) => t.en.split(" ").length > 4 && !CYRILLIC.test(t.ru)).map(([p]) => p);
    expect(untranslated).toEqual([]);
  });

  it("names every calendar window and exam round in each language", () => {
    for (const o of OLYMPIADS) {
      for (const lang of LANGS) {
        for (const w of o.calendar.windows) expect(windowLabel(w, lang).length, `${o.slug} ${lang}`).toBeGreaterThan(1);
        for (const r of o.exam.rounds) expect(roundName(r, lang).length, `${o.slug} ${lang}`).toBeGreaterThan(1);
      }
    }
  });
});
