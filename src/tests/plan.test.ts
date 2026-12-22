import { describe, expect, it } from "vitest";
import { getOlympiad } from "@/data/olympiads";
import { DEMO_PROFILES } from "@/data/demoProfiles";
import { addDays } from "@/lib/dates";
import { DAY_LIMIT, checkWorkload, generatePlan } from "@/lib/planGenerator";
import { progressOn, streakOn } from "@/lib/tracker";
import type { Profile, StudyLog } from "@/lib/types";
import { NOW, student } from "./fixtures";

const pick = (...slugs: string[]) => slugs.map((s) => getOlympiad(s)!);
const days = (d: string): Profile["days"] => {
  const [mon, tue, wed, thu, fri, sat, sun] = d.split("").map((c) => (c === "f" ? "free" : c === "l" ? "light" : "blocked")) as Profile["days"]["mon"][];
  return { mon: mon!, tue: tue!, wed: wed!, thu: thu!, fri: fri!, sat: sat!, sun: sun! };
};

describe("generatePlan", () => {
  it("spends exactly the weekly hours, never on blocked days, for many shapes of week", () => {
    for (const weeklyHours of [3, 4.5, 7, 9, 12, 18, 25, 30, 40])
      for (const shape of ["fffffff", "lflflfb", "bbbbbff", "lllllbb", "fbbbbbb", "lbbbbbb"])
        for (const secondarySubjects of [[], ["ai"], ["ai", "physics"]] as Profile["secondarySubjects"][]) {
          const p = student({ weeklyHours, days: days(shape), secondarySubjects });
          const plan = generatePlan(p, [], NOW);
          for (const phase of plan.phases) {
            const total = phase.week.reduce((s, d) => s + d.blocks.reduce((t, b) => t + b.minutes, 0), 0);
            expect(total).toBe(plan.weeklyMinutes);
            for (const d of phase.week) {
              expect(d.blocks.reduce((t, b) => t + b.minutes, 0)).toBe(d.minutes);
              expect(d.minutes).toBeLessThanOrEqual(DAY_LIMIT[d.load]);
              for (const b of d.blocks) expect(b.minutes).toBeGreaterThan(0);
            }
          }
        }
  });

  it("does not chop a short day into 15-minute pieces", () => {
    const plan = generatePlan(student({ weeklyHours: 6, days: days("lllllff") }), [], NOW);
    for (const phase of plan.phases)
      for (const d of phase.week.filter((x) => x.load === "light"))
        expect(d.blocks.filter((b) => b.stream === "theory" || b.stream === "drills").length).toBeLessThanOrEqual(1);
  });

  it("covers the horizon with no gap between phases", () => {
    for (const d of DEMO_PROFILES) {
      const plan = generatePlan(d.profile, [], NOW);
      expect(plan.phases[0]!.start).toBe(plan.start);
      expect(plan.phases[1]!.start).toBe(addDays(plan.phases[0]!.end, 1));
      expect(plan.phases[2]!.start).toBe(addDays(plan.phases[1]!.end, 1));
      expect(plan.phases[2]!.end).toBe(plan.end);
    }
  });

  it("gives the primary subject the largest share", () => {
    const plan = generatePlan(student({ secondarySubjects: ["ai"], weeklyHours: 14 }), [], NOW);
    const minutes = (s: string) => plan.phases[0]!.week.flatMap((d) => d.blocks).filter((b) => b.subject === s).reduce((t, b) => t + b.minutes, 0);
    expect(minutes("mathematics")).toBeGreaterThan(minutes("ai"));
    expect(minutes("ai")).toBeGreaterThan(0);
  });

  it("marks which dates are official and which are only usual seasons", () => {
    const { milestones } = generatePlan(student({ horizon: "1_year" }), pick("imo", "ibo"), NOW);
    expect(milestones.find((m) => m.id === "imo:2027-07-16")).toMatchObject({ certainty: "official", date: "2027-07-16", title: "IMO in Budapest, Hungary" });
    expect(milestones.find((m) => m.id === "ibo:2027-07-18")!.certainty).toBe("reported");
    expect(milestones.filter((m) => m.id.includes(":registration:")).every((m) => m.certainty === "usual")).toBe(true);
    expect(milestones).toEqual([...milestones].sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title)));
  });
});

describe("workload guard", () => {
  it("warns about four majors under eight hours and offers a pair", () => {
    const p = student({ weeklyHours: 6 });
    const targets = pick("imo", "apmo", "izho", "ioai");
    expect(checkWorkload(p, targets)[0]!.severity).toBe("high");
    const { suggestion } = generatePlan(p, targets, NOW);
    expect(suggestion?.main).toBeTruthy();
    expect(suggestion?.feeder?.category).toBe("feeder");
  });
  it("does not count feeders as majors", () => {
    expect(checkWorkload(student({ weeklyHours: 7 }), pick("math-kangaroo", "purple-comet", "bebras", "kaggle-start"))).toEqual([]);
  });
  it("warns when all weekdays are blocked", () => {
    expect(checkWorkload(student({ days: days("bbbbbff"), weeklyHours: 6 }), [])[0]!.title).toContain("weekdays");
  });
  it("survives a week with every day blocked", () => {
    const plan = generatePlan(student({ days: days("bbbbbbb") }), [], NOW);
    expect(plan.weeklyMinutes).toBe(0);
    expect(plan.warnings[0]!.title).toBe("Every day is blocked");
  });
});

describe("tracker", () => {
  const log = (date: string, minutes = 60): StudyLog => ({ id: date, date, minutes, stream: "drills", subject: "mathematics", note: "" });

  it("skips blocked days in a streak", () => {
    // Monday 21 December. Sunday is blocked in this profile.
    expect(streakOn([log("2026-12-21"), log("2026-12-19"), log("2026-12-18")], student(), NOW)).toBe(3);
  });
  it("does not break the streak before today's session", () => {
    expect(streakOn([log("2026-12-19"), log("2026-12-18")], student(), NOW)).toBe(2);
  });
  it("measures pace from the plan's start, not from four weeks before it", () => {
    const p = progressOn([log("2026-12-21", 90)], student(), 540, "2026-12-21", "2026-12-21");
    expect(p.pace.state).toBe("ahead");
    expect(p.weekMinutes).toBe(90);
  });
});
