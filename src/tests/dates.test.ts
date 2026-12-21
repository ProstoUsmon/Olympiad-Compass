import { describe, expect, it } from "vitest";
import { ageOn, weekStart } from "@/lib/dates";
import { formatDate, formatMonths, formatRange, hours } from "@/i18n/format";

describe("ageOn", () => {
  const known = { age: 13, ageAsOf: "2026-12-21", birthMonth: 11 };

  it("is exact when the birth month is known", () => {
    expect(ageOn(known, "2026-12-31")).toEqual({ min: 13, max: 13 });
    expect(ageOn(known, "2027-07-01")).toEqual({ min: 13, max: 13 });
    expect(ageOn(known, "2027-12-31")).toEqual({ min: 14, max: 14 });
    expect(ageOn(known, "2028-12-31")).toEqual({ min: 15, max: 15 });
  });

  it("gives a range when it is not", () => {
    expect(ageOn({ ...known, birthMonth: null }, "2027-07-01")).toEqual({ min: 13, max: 14 });
  });

  it("stays unsure when the birthday is in the month the profile was saved", () => {
    expect(ageOn({ ...known, birthMonth: 12 }, "2027-07-01")).toEqual({ min: 13, max: 14 });
  });

  it("handles a birthday on 29 February", () => {
    expect(ageOn({ age: 12, ageAsOf: "2028-02-29", birthMonth: 2 }, "2029-03-01").max).toBe(13);
  });
});

describe("formatting", () => {
  it("shortens ranges", () => {
    expect(formatRange("2027-07-16", "2027-07-26", "en")).toBe("16 to 26 July 2027");
    expect(formatRange("2026-09-25", "2026-10-05", "en")).toBe("25 September to 5 October 2026");
  });
  it("speaks Russian and Uzbek", () => {
    expect(formatDate("2027-07-16", "ru")).toBe("16 июля 2027");
    expect(formatDate("2027-07-16", "uz")).toBe("16-iyul, 2027");
    expect(formatRange("2027-07-16", "2027-07-26", "ru")).toBe("16–26 июля 2027");
    expect(formatMonths(1, 12, "uz")).toBe("Yil bo‘yi");
    expect(hours(90, "ru")).toBe("1 ч 30 мин");
  });
  it("starts weeks on Monday", () => {
    expect(weekStart("2026-12-20")).toBe("2026-12-14");
    expect(weekStart("2026-12-21")).toBe("2026-12-21");
  });
});
