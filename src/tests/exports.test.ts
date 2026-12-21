import { describe, expect, it } from "vitest";
import { getOlympiad } from "@/data/olympiads";
import { buildIcs, fold } from "@/lib/icsExport";
import { buildMarkdown } from "@/lib/markdownExport";
import { generatePlan } from "@/lib/planGenerator";
import { EMPTY_STATE, exportBackup, importBackup } from "@/lib/storage";
import { NOW, student } from "./fixtures";

const targets = ["imo", "ijso", "izho"].map((s) => getOlympiad(s)!);
const profile = student({ name: "O'tkir *test*", horizon: "1_year" });
const plan = generatePlan(profile, targets, NOW);

describe("calendar file", () => {
  const ics = buildIcs(plan.milestones, new Date("2026-12-21T00:00:00Z"));

  it("is well formed", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(plan.milestones.length);
    expect(ics.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    const ids = ics.match(/^UID:.*$/gm)!;
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("keeps every line within 75 bytes", () => {
    for (const line of ics.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(fold("Ж".repeat(80)).replace(/\r\n /g, "")).toBe("Ж".repeat(80));
  });
  it("confirms only official dates and ends all-day events on the following day", () => {
    const flat = ics.replace(/\r\n /g, "");
    const imo = flat.split("BEGIN:VEVENT").find((e) => e.includes("SUMMARY:IMO in Budapest"))!;
    expect(imo).toContain("DTSTART;VALUE=DATE:20270716");
    expect(imo).toContain("DTEND;VALUE=DATE:20270727");
    expect(imo).toContain("STATUS:CONFIRMED");
    for (const e of flat.split("BEGIN:VEVENT").filter((x) => x.includes("SUMMARY:Usual season"))) expect(e).toContain("STATUS:TENTATIVE");
  });
});

describe("markdown brief", () => {
  const md = buildMarkdown(profile, targets, plan, { topicsDone: ["math-1-1"], milestonesDone: [] }, NOW);
  it("includes the student, school, targets and verification dates", () => {
    expect(md).toContain(profile.school.name);
    for (const o of targets) expect(md).toContain(o.name.en);
    expect(md).toContain("Verified, 21 December 2026");
    expect(md).toContain("- [x] Writing a clear proof");
  });
  it("escapes typed text", () => {
    expect(md).toContain("O'tkir \\*test\\*");
  });
});

describe("backup", () => {
  it("survives a round trip", () => {
    const state = { ...EMPTY_STATE, profile, targets: ["imo"], planStart: NOW };
    expect(importBackup(exportBackup(state))).toEqual({ ok: true, state });
  });
  it("explains what is wrong with a bad file", () => {
    expect(importBackup("hello")).toMatchObject({ ok: false });
    const broken = JSON.parse(exportBackup({ ...EMPTY_STATE, profile }));
    broken.state.profile.age = 45;
    const result = importBackup(JSON.stringify(broken));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.where).toBe("state > profile > age");
  });
});

describe("exports in other languages", () => {
  it("writes the brief and calendar in Russian and Uzbek", () => {
    const ru = buildMarkdown(profile, targets, generatePlan(profile, targets, NOW, "ru"), { topicsDone: [], milestonesDone: [] }, NOW, "ru");
    expect(ru).toContain("Олимпиадный план");
    expect(ru).toContain("Международная математическая олимпиада");
    const uz = buildIcs(generatePlan(profile, targets, NOW, "uz").milestones, new Date("2026-12-21T00:00:00Z"), "uz");
    expect(uz.replace(/\r\n /g, "")).toContain("Qoidalar va sanalar");
  });
});
