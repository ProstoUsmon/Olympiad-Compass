import { beforeEach, describe, expect, it, vi } from "vitest";
import { addDays } from "@/lib/dates";
import { generatePlan } from "@/lib/planGenerator";
import { monthWeeks, sessionsOn } from "@/lib/schedule";
import { store } from "@/lib/storage";
import { actions } from "@/lib/useAppState";
import { NOW, student } from "./fixtures";

describe("month grid", () => {
  it("runs from Monday to Sunday and covers the month", () => {
    const weeks = monthWeeks(2026, 12);
    expect(weeks[0]![0]).toBe("2026-11-30");
    expect(weeks.at(-1)![6]).toBe("2027-01-03");
    expect(weeks.every((w) => w.length === 7)).toBe(true);
  });
});

describe("ideas for a day", () => {
  const plan = generatePlan(student(), [], NOW);
  it("gives topics and materials on study days and nothing on blocked days", () => {
    const tuesday = sessionsOn(plan, [], "2026-12-22");
    expect(tuesday.length).toBeGreaterThan(0);
    expect(tuesday.every((s) => s.resources.length > 0)).toBe(true);
    expect(sessionsOn(plan, [], "2026-12-27")).toEqual([]); // Sunday is blocked
    expect(sessionsOn(plan, [], addDays(plan.end, 1))).toEqual([]);
  });
});

describe("daily plan", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    store.set((s) => ({ ...s, days: {} }));
  });
  it("starts each day empty and keeps the days before", () => {
    actions.addTask("2026-12-21", " Geometry ");
    actions.toggleTask("2026-12-21", store.get().days["2026-12-21"]![0]!.id);
    expect(store.get().days["2026-12-22"]).toBeUndefined();
    actions.addTask("2026-12-22", "Algebra");
    expect(store.get().days["2026-12-21"]).toMatchObject([{ text: "Geometry", done: true }]);
    expect(store.get().days["2026-12-22"]).toMatchObject([{ text: "Algebra", done: false }]);
  });
  it("ignores empty lines and forgets a day with nothing in it", () => {
    actions.addTask("2026-12-23", "   ");
    expect(store.get().days).toEqual({});
    actions.addTask("2026-12-23", "Read");
    actions.removeTask("2026-12-23", store.get().days["2026-12-23"]![0]!.id);
    expect(store.get().days).toEqual({});
  });
});
