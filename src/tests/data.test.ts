import { describe, expect, it } from "vitest";
import { ALL_OLYMPIADS, OLYMPIADS } from "@/data/olympiads";
import { EXCLUDED, uzAccess } from "@/data/olympiads/uzbekistan";
import { SUBJECTS } from "@/data/subjects";
import { DEMO_PROFILES } from "@/data/demoProfiles";
import { SUBJECT_IDS, olympiadSchema, profileSchema } from "@/lib/schemas";
import { validateData } from "@/lib/validateData";
import { NOW } from "./fixtures";

describe("olympiad data", () => {
  it("has no errors or warnings", () => {
    expect(validateData(OLYMPIADS, NOW)).toEqual([]);
  });
  it("covers all 13 subjects", () => {
    expect(SUBJECTS.map((s) => s.id).sort()).toEqual([...SUBJECT_IDS].sort());
  });
  it("has valid demo profiles with real targets", () => {
    const slugs = new Set(OLYMPIADS.map((o) => o.slug));
    for (const d of DEMO_PROFILES) {
      expect(profileSchema.safeParse(d.profile).success).toBe(true);
      for (const t of d.targets) expect(slugs.has(t)).toBe(true);
    }
  });
});

describe("the validator itself", () => {
  const imo = OLYMPIADS[0]!;
  it("catches duplicates and broken links between records", () => {
    const messages = validateData([...OLYMPIADS, { ...imo }, { ...imo, slug: "copy", counterparts: ["nope"] }], NOW).map((i) => i.message);
    expect(messages).toContain("duplicate slug");
    expect(messages).toContain('counterpart "nope" does not exist');
  });
  it("rejects bad dates, missing URLs and a badge without proof", () => {
    const edit = (v: Partial<typeof imo.verification>) => olympiadSchema.safeParse({ ...imo, verification: { ...imo.verification, ...v } }).success;
    expect(edit({})).toBe(true);
    expect(edit({ lastVerifiedDate: "2026-02-30" })).toBe(false);
    expect(edit({ sourceUrl: "" })).toBe(false);
    expect(edit({ checkedClaims: [] })).toBe(false);
    expect(edit({ lastVerifiedDate: null })).toBe(false);
  });
});

describe("olympiads for Uzbekistan", () => {
  const slugs = new Set(OLYMPIADS.map((o) => o.slug));
  it("leaves out contests that Uzbekistan cannot enter", () => {
    for (const s of EXCLUDED) {
      expect(ALL_OLYMPIADS.some((o) => o.slug === s)).toBe(true);
      expect(slugs.has(s)).toBe(false);
    }
    for (const o of OLYMPIADS.filter((x) => x.access.scope === "country")) expect(o.access.countries).toContain("UZ");
  });
  it("has every subject olympiad on the state list that the app covers", () => {
    expect(OLYMPIADS.filter((o) => uzAccess(o) === "official")).toHaveLength(23);
  });
  it("has the Caucasus olympiad and IMAS", () => {
    expect(slugs.has("caucasus") && slugs.has("imas")).toBe(true);
  });
});
