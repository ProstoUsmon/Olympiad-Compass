import { describe, expect, it } from "vitest";
import { ALL_OLYMPIADS, OLYMPIADS, getOlympiad } from "@/data/olympiads";
import { DEMO_PROFILES } from "@/data/demoProfiles";
import { firstReachableYear, nextFinal } from "@/lib/calendar";
import { groupMatches, matchAll, matchOne } from "@/lib/matchingEngine";
import type { Profile } from "@/lib/types";
import { NOW, demo, student } from "./fixtures";

const match = (slug: string, change: Partial<Profile> = {}, now = NOW) => matchOne(student(change), ALL_OLYMPIADS.find((o) => o.slug === slug)!, now);
const school = (type: Profile["school"]["type"], support: Profile["school"]["support"]) => ({ school: { name: "Test school", type, support } });

describe("age rules", () => {
  it("counts the editions left before the IJSO limit", () => {
    const m = match("ijso", { birthMonth: 11 });
    expect(m.flags[0]).toMatchObject({ kind: "ok", title: "Age fits" });
    expect(m.flags[0]!.detail).toContain("up to and including 2028");
  });

  it("closes IJSO for a 16-year-old and says why", () => {
    const m = match("ijso", { age: 16, birthMonth: 3 });
    expect(m.bucket).toBe("closed");
    expect(m.score).toBeLessThanOrEqual(20);
    expect(m.flags[0]!.detail).toContain("17 on 31 December 2027");
  });

  it("shows when a minimum age will be reached", () => {
    const m = match("igeo", { birthMonth: 11, primarySubject: "geography" });
    expect(m.yearsUntilEligible).toBe(3);
    expect(m.flags[0]!.title).toBe("Eligible in 3 years");
    expect(m.cap?.value).toBe(40);
  });

  it("asks for a birth month when the answer depends on it", () => {
    const m = match("ijso", { age: 14, birthMonth: null });
    expect(m.flags[0]!.kind).toBe("check");
    expect(m.parts[0]!.reason).toContain("birth month");
  });

  it("applies grade limits", () => {
    expect(match("british-biology-olympiad", { grade: 7, country: "GB" }).yearsUntilEligible).toBeGreaterThanOrEqual(2);
    expect(match("amc", { grade: 12 }, "2026-10-01").bucket).not.toBe("closed");
  });
});

describe("honest scores", () => {
  it("does not flatter a novice about the IMO", () => {
    const m = match("imo");
    expect(m.score).toBeLessThanOrEqual(60);
    expect(m.cap?.reason).toContain("National contender level");
  });
  it("scores an open contest at the right level above a national team place", () => {
    expect(match("amc").score).toBeGreaterThan(match("ijso").score);
  });
  it("does not call an edition the last one when the birth month is missing", () => {
    const m = match("ijso", { birthMonth: null });
    expect(m.flags[0]!.detail).toContain("perhaps 2028");
    expect(m.flags[0]!.detail).not.toContain("last eligible");
  });
  it("says entry is open when it is", () => {
    expect(match("math-kangaroo").nextStep).toContain("closes by the end of February");
    expect(match("math-kangaroo", {}, "2026-10-01").nextStep).toContain("before December");
  });
});

describe("region rules", () => {
  it("keeps country-only contests visible but closed", () => {
    const m = match("usaaao", { primarySubject: "astronomy" });
    expect(m.bucket).toBe("closed");
    expect(m.nextStep).toContain("past papers");
  });
  it("treats guest regions as a stretch", () => {
    expect(match("eupho", { primarySubject: "physics", level: "international_track", age: 16 }).bucket).toBe("stretch");
  });
  it("flags passports for team contests only", () => {
    const abroad = { residency: "resident_non_citizen" as const };
    expect(match("imo", abroad).flags.some((f) => f.title.includes("Passport"))).toBe(true);
    expect(match("usaco", { ...abroad, primarySubject: "informatics" }).flags.some((f) => f.title.includes("Passport"))).toBe(false);
  });
  it("shows girls' contests only to students who ask for them", () => {
    expect(match("egmo").bucket).toBe("closed");
    expect(match("egmo", { girlsContests: true, country: "PL", level: "national_contender" }).bucket).toBe("eligible_now");
  });
});

describe("school path", () => {
  it("changes the score for school-nominated contests", () => {
    const team = match("izho", school("specialized_stem", "active_team"));
    const alone = match("izho", school("public_general", "self_study"));
    expect(team.parts[2]!.score).toBeGreaterThan(alone.parts[2]!.score + 15);
    expect(alone.flags.some((f) => f.title === "Your school must nominate you")).toBe(true);
  });
  it("makes no difference when students register themselves", () => {
    const a = match("usaco", school("specialized_stem", "active_team"));
    const b = match("usaco", school("homeschool", "self_study"));
    expect(a.parts[2]!.score).toBe(b.parts[2]!.score);
  });
  it("uses Uzbekistan's route in the next step", () => {
    expect(match("imo", { grade: 7 }).nextStep).toContain("starts in grade 9");
    expect(match("imo", { grade: 9, age: 15 }).nextStep).toContain("September");
  });
});

describe("seasons", () => {
  it("looks at the next IJSO once this year's is over", () => {
    expect(nextFinal(getOlympiad("ijso")!, NOW).start.slice(0, 4)).toBe("2027");
    expect(nextFinal(getOlympiad("ijso")!, "2026-09-01").start.slice(0, 4)).toBe("2026");
  });
  it("moves the first realistic edition on when entry has closed", () => {
    expect(firstReachableYear(getOlympiad("imo")!, NOW)).toEqual({ year: 2028, seasonUnderWay: true });
    expect(firstReachableYear(getOlympiad("imo")!, "2026-08-15")).toEqual({ year: 2027, seasonUnderWay: false });
  });
});

describe("matchAll", () => {
  const everyone = DEMO_PROFILES.map((d) => demo(d.id));

  it("never drops an olympiad from the chosen subjects", () => {
    for (const p of everyone) {
      const aims = [p.primarySubject, ...p.secondarySubjects];
      const expected = OLYMPIADS.filter((o) => o.subjects.some((s) => aims.includes(s))).length;
      const groups = groupMatches(matchAll(p, NOW));
      expect(Object.values(groups).flat()).toHaveLength(expected);
    }
  });
  it("keeps scores between 0 and 100 and equal to the parts shown", () => {
    for (const p of everyone)
      for (const m of matchAll(p, NOW)) {
        const sum = m.parts.reduce((t, x) => t + x.score, 0);
        expect(m.score).toBe(m.cap ? m.cap.value : sum);
        expect(m.score).toBeGreaterThanOrEqual(0);
        expect(m.score).toBeLessThanOrEqual(100);
        for (const x of m.parts) expect(x.score).toBeLessThanOrEqual(x.max);
        expect(m.nextStep.length).toBeGreaterThan(10);
      }
  });
  it("gives every demo profile a flagship and something to enter", () => {
    for (const p of everyone) {
      const g = groupMatches(matchAll(p, NOW));
      expect(g.flagship.length).toBeGreaterThan(0);
      expect(g.eligible_now.length + g.feeders.length).toBeGreaterThan(0);
    }
  });
  it("never sends a student to a contest that is closed to them", () => {
    for (const p of everyone)
      for (const m of matchAll(p, NOW)) {
        const named = OLYMPIADS.find((o) => new RegExp(`enter ${o.shortName}\\.`).test(m.nextStep) || m.nextStep.includes(`Look at ${o.shortName} instead`));
        if (named) expect(matchOne(p, named, NOW).bucket).not.toBe("closed");
      }
  });
});
