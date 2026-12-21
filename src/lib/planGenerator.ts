/** Builds a dated study plan from a profile and the olympiads it aims at. Pure: no clock, no storage. */
import { NATIONAL_ROUTES } from "@/data/countries";
import { getSubject, type Topic } from "@/data/subjects";
import { pick, type Lang } from "@/i18n/core";
import { dict } from "@/i18n/dicts";
import { formatMonths, formatRange } from "@/i18n/format";
import { nextWindow, upcomingEditions } from "./calendar";
import { addDays, daysBetween, weekStart } from "./dates";
import { openQuestion, registersText, windowLabel } from "./describe";
import { DAY_KEYS, HORIZON_WEEKS, LEVEL_ORDER } from "./labels";
import { matchAll } from "./matchingEngine";
import type { DayKey, Olympiad, Profile, Stream, SubjectId } from "./types";

export interface Block {
  stream: Stream;
  subject: SubjectId;
  minutes: number;
}

export interface DayPlan {
  key: DayKey;
  load: Profile["days"][DayKey];
  minutes: number;
  blocks: Block[];
}

export interface Phase {
  id: "foundations" | "core" | "contest";
  start: string;
  end: string;
  weeks: number;
  mix: Record<Stream, number>;
  week: DayPlan[];
  topics: { subject: SubjectId; topics: Topic[] }[];
}

export interface Milestone {
  id: string;
  date: string;
  title: string;
  detail: string;
  /** official = date read on an official page; reported = secondary source; usual = typical season only. */
  certainty: "official" | "reported" | "usual";
  slug: string | null;
}

export interface Warning {
  severity: "high" | "medium";
  title: string;
  detail: string;
}

export interface Plan {
  start: string;
  end: string;
  weeklyMinutes: number;
  requestedMinutes: number;
  split: { subject: SubjectId; percent: number }[];
  phases: Phase[];
  milestones: Milestone[];
  warnings: Warning[];
  suggestion: { main: Olympiad | null; feeder: Olympiad | null } | null;
}

/** The most a student can do on one day without losing sleep or homework. */
export const DAY_LIMIT = { free: 5 * 60, light: 2 * 60, blocked: 0 } as const;
const DAY_WEIGHT = { free: 3, light: 1, blocked: 0 } as const;
const STEP = 15;
const toStep = (m: number) => Math.round(m / STEP) * STEP;

const PHASES = [
  { id: "foundations", mix: { theory: 50, drills: 40, mocks: 5, admin: 5 } },
  { id: "core", mix: { theory: 30, drills: 50, mocks: 15, admin: 5 } },
  { id: "contest", mix: { theory: 15, drills: 40, mocks: 40, admin: 5 } },
] as const;

/** Share of the calendar each phase takes, by current level. */
const PHASE_SHARE: Record<Profile["level"], [number, number, number]> = {
  foundation: [0.45, 0.38, 0.17],
  olympiad_novice: [0.33, 0.42, 0.25],
  national_contender: [0.2, 0.45, 0.35],
  international_track: [0.12, 0.45, 0.43],
};

export function subjectSplit(profile: Profile): Plan["split"] {
  const [a, b] = profile.secondarySubjects;
  if (a && b) return [{ subject: profile.primarySubject, percent: 60 }, { subject: a, percent: 20 }, { subject: b, percent: 20 }];
  if (a) return [{ subject: profile.primarySubject, percent: 70 }, { subject: a, percent: 30 }];
  return [{ subject: profile.primarySubject, percent: 100 }];
}

export const weeklyCapacity = (profile: Profile) => DAY_KEYS.reduce((sum, d) => sum + DAY_LIMIT[profile.days[d]], 0);

/** Minutes for each day of the week. The total always equals `total`. */
function shareDays(profile: Profile, total: number): number[] {
  const weights = DAY_KEYS.map((d) => DAY_WEIGHT[profile.days[d]]);
  const limits = DAY_KEYS.map((d) => DAY_LIMIT[profile.days[d]]);
  const sum = weights.reduce<number>((a, b) => a + b, 0);
  if (sum === 0) return DAY_KEYS.map(() => 0);

  const minutes = weights.map((w, i) => Math.min(limits[i]!, toStep((total * w) / sum)));
  // Rounding and daily limits leave a remainder. Hand it out in small steps.
  let rest = total - minutes.reduce((a, b) => a + b, 0);
  for (let guard = 0; rest !== 0 && guard < 500; guard++) {
    const step = rest > 0 ? STEP : -STEP;
    const options = DAY_KEYS.map((_, i) => i).filter((i) => (step > 0 ? minutes[i]! + STEP <= limits[i]! : minutes[i]! >= STEP));
    if (options.length === 0) break;
    options.sort((x, y) => (step > 0 ? weights[y]! - weights[x]! || minutes[x]! - minutes[y]! : minutes[y]! - minutes[x]!));
    minutes[options[0]!]! += step;
    rest -= step;
  }
  return minutes;
}

function buildWeek(profile: Profile, total: number, mix: Record<Stream, number>, split: Plan["split"]): DayPlan[] {
  const minutes = shareDays(profile, total);
  const real = minutes.reduce((a, b) => a + b, 0);
  const left = [...minutes];
  const parts: { day: number; stream: Stream; minutes: number }[] = [];
  const put = (day: number, stream: Stream, m: number) => {
    if (m <= 0) return;
    parts.push({ day, stream, minutes: m });
    left[day]! -= m;
  };

  // Mocks need one long sitting, so they get the biggest day. Ties go to the weekend.
  let mocks = real >= 180 ? Math.max(30, toStep((real * mix.mocks) / 100)) : toStep((real * mix.mocks) / 100);
  for (const day of left.map((_, i) => i).sort((a, b) => left[b]! - left[a]! || b - a)) {
    if (mocks <= 0) break;
    const m = Math.min(mocks, left[day]!, 240);
    put(day, "mocks", m);
    mocks -= m;
  }
  // Emails and forms fit on the lightest day.
  const adminDay = left.map((_, i) => i).filter((i) => left[i]! >= STEP).sort((a, b) => left[a]! - left[b]!)[0];
  if (adminDay !== undefined) put(adminDay, "admin", Math.min(left[adminDay]!, Math.max(STEP, toStep((real * mix.admin) / 100))));

  const open = left.reduce((a, b) => a + b, 0);
  const theory = Math.min(open, toStep((real * mix.theory) / 100));
  let theoryLeft = theory;
  const takeTheory = (day: number, m: number) => {
    put(day, "theory", m);
    theoryLeft -= m;
  };
  // A short day gets one kind of work, because switching after 15 minutes wastes it.
  const short = left.map((_, i) => i).filter((i) => left[i]! > 0 && left[i]! <= 45);
  short.forEach((day, n) => {
    if (n % 2 === 0 && left[day]! <= theoryLeft) takeTheory(day, left[day]!);
  });
  // Longer days share the rest of the theory, in pieces of at least half an hour.
  const long = left.map((_, i) => i).filter((i) => left[i]! > 45);
  const room = long.reduce((sum, i) => sum + left[i]!, 0);
  const longTheory = theoryLeft;
  for (const day of long) {
    const m = Math.min(theoryLeft, left[day]!, Math.max(30, toStep((longTheory * left[day]!) / room)));
    if (m >= 30) takeTheory(day, m);
  }
  left.slice().forEach((free, day) => put(day, "drills", free));

  // Give each block to the subject that is furthest behind its share.
  const study = parts.filter((p) => p.stream === "theory" || p.stream === "drills").reduce((s, p) => s + p.minutes, 0);
  const owed = new Map(split.map((s) => [s.subject, (study * s.percent) / 100]));
  const order: Stream[] = ["theory", "drills", "mocks", "admin"];
  const days = DAY_KEYS.map<DayPlan>((d, i) => ({ key: d, load: profile.days[d], minutes: minutes[i]!, blocks: [] }));
  for (const p of [...parts].sort((a, b) => a.day - b.day || order.indexOf(a.stream) - order.indexOf(b.stream))) {
    let subject = profile.primarySubject;
    if (p.stream === "theory" || p.stream === "drills") {
      subject = [...owed.entries()].sort((a, b) => b[1] - a[1])[0]![0];
      owed.set(subject, owed.get(subject)! - p.minutes);
    }
    days[p.day]!.blocks.push({ stream: p.stream, subject, minutes: p.minutes });
  }
  return days;
}

/* -------------------------------- Milestones -------------------------------- */

export function buildMilestones(profile: Profile | null, targets: Olympiad[], start: string, end: string, lang: Lang = "en"): Milestone[] {
  const t = dict(lang).planText.milestone;
  const out: Milestone[] = [];
  const add = (m: Milestone) => {
    if (m.date >= start && m.date <= end && !out.some((x) => x.id === m.id)) out.push(m);
  };

  for (const o of targets) {
    if (o.verification.status !== "verified")
      add({
        id: `${o.slug}:check`, date: addDays(start, 7), slug: o.slug, certainty: "usual",
        title: t.check(o.shortName),
        detail: t.stillOpen(o.verification.openQuestions.map((q) => openQuestion(q, lang)).join("; ")),
      });

    const editions = upcomingEditions(o, start);
    for (const e of editions) {
      const place = pick(e.place, lang);
      add({ id: `${o.slug}:${e.start}`, date: e.start, slug: o.slug, certainty: e.confidence, title: t.edition(o.shortName, place), detail: t.editionDetail(formatRange(e.start, e.end, lang), place) });
    }

    o.calendar.windows.forEach((w, i) => {
      if (w.startMonth === 1 && w.endMonth === 12) return;
      if (w.kind === "final" && editions.length > 0) return;
      const dates = nextWindow(w, start);
      const season = formatMonths(w.startMonth, w.endMonth, lang);
      if (w.kind === "registration")
        add({ id: `${o.slug}:ask:${i}`, date: addDays(dates.start, -21), slug: o.slug, certainty: "usual", title: t.ask(o.shortName), detail: t.askDetail(registersText(o, lang), season) });
      add({ id: `${o.slug}:${w.kind}:${i}`, date: dates.start, slug: o.slug, certainty: "usual", title: t.window(o.shortName, windowLabel(w, lang)), detail: t.usual(season) });
    });
  }

  const route = profile ? NATIONAL_ROUTES[profile.country] : undefined;
  if (route && targets.some((o) => o.entryFormat === "national_selection_only")) {
    const school = nextWindow({ kind: "registration", label: "school_round", startMonth: 9, endMonth: 9, note: null }, start);
    add({
      id: `${route.country}:school-stage`, date: addDays(school.start, -10), slug: null, certainty: "usual",
      title: t.schoolStage, detail: t.schoolStageDetail(pick(route.registration, lang), pick(route.stages[0]!.when, lang)),
    });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}

/* --------------------------------- Warnings --------------------------------- */

const MIN_HOURS: Record<Olympiad["prep"]["intensity"], number> = { light: 2, steady: 4, heavy: 8, extreme: 12 };

export function checkWorkload(profile: Profile, targets: Olympiad[], lang: Lang = "en"): Warning[] {
  const t = dict(lang).planText.warn;
  const c = dict(lang).common;
  const warnings: Warning[] = [];
  const hours = profile.weeklyHours;
  const majors = targets.filter((o) => o.category !== "feeder");
  const capacity = weeklyCapacity(profile);
  const weekdays = (["mon", "tue", "wed", "thu", "fri"] as const).every((d) => profile.days[d] === "blocked");

  if (majors.length >= 4 && hours < 8) warnings.push({ severity: "high", title: t.tooMany(majors.length, hours), detail: t.tooManyDetail });
  else if (majors.length >= 3 && hours < 12) warnings.push({ severity: "medium", title: t.aLot(majors.length, hours), detail: t.aLotDetail });

  if (capacity === 0) warnings.push({ severity: "high", title: t.allBlocked, detail: t.allBlockedDetail });
  else if (weekdays) warnings.push({ severity: "high", title: t.weekdays, detail: t.weekdaysDetail });

  if (capacity > 0 && hours * 60 > capacity) warnings.push({ severity: "medium", title: t.noFit(hours), detail: t.noFitDetail(Math.floor(capacity / 60)) });

  const hardest = [...majors].sort((a, b) => MIN_HOURS[b.prep.intensity] - MIN_HOURS[a.prep.intensity])[0];
  if (hardest && hours < MIN_HOURS[hardest.prep.intensity] && LEVEL_ORDER.indexOf(profile.level) < 3 && !(majors.length >= 4 && hours < 8))
    warnings.push({ severity: "medium", title: t.hardest(hardest.shortName, c.hoursRange(hardest.prep.hours[0], hardest.prep.hours[1])), detail: t.hardestDetail(hours) });
  return warnings;
}

/* ----------------------------------- Plan ----------------------------------- */

export function generatePlan(profile: Profile, targets: Olympiad[], startDate: string, lang: Lang = "en"): Plan {
  const start = weekStart(startDate);
  const weeks = HORIZON_WEEKS[profile.horizon];
  const end = addDays(start, weeks * 7 - 1);
  const requested = Math.round(profile.weeklyHours * 60);
  const weekly = toStep(Math.min(requested, weeklyCapacity(profile)));
  const split = subjectSplit(profile);

  const share = PHASE_SHARE[profile.level];
  const first = Math.max(2, Math.round(weeks * share[0]));
  const second = Math.max(2, Math.round(weeks * share[1]));
  const lengths = [first, second, weeks - first - second];

  let cursor = start;
  const phases = PHASES.map<Phase>((p, i) => {
    const length = lengths[i]!;
    const from = cursor;
    cursor = addDays(cursor, length * 7);
    return {
      id: p.id, start: from, end: addDays(cursor, -1), weeks: length, mix: p.mix,
      week: buildWeek(profile, weekly, p.mix, split),
      topics: split.map(({ subject }) => ({ subject, topics: getSubject(subject).topics.filter((t) => t.stage === i + 1) })),
    };
  });

  const warnings = checkWorkload(profile, targets, lang);
  let suggestion: Plan["suggestion"] = null;
  if (warnings.some((w) => w.severity === "high") || targets.length === 0) {
    const matches = matchAll(profile, startDate).filter((m) => m.olympiad.subjects.includes(profile.primarySubject));
    const best = (bucket: string) => [...matches].filter((m) => m.bucket === bucket).sort((a, b) => b.score - a.score)[0]?.olympiad ?? null;
    suggestion = { main: best("eligible_now") ?? best("flagship") ?? best("stretch"), feeder: best("feeders") };
  }

  return {
    start, end, weeklyMinutes: weekly, requestedMinutes: requested, split, phases,
    milestones: buildMilestones(profile, targets, startDate, end, lang), warnings, suggestion,
  };
}

export const phaseOn = (plan: Plan, date: string): Phase =>
  plan.phases.find((p) => date >= p.start && date <= p.end) ?? (date < plan.start ? plan.phases[0]! : plan.phases[plan.phases.length - 1]!);

export const weekNumber = (plan: Plan, date: string) => Math.max(1, Math.floor(daysBetween(plan.start, date) / 7) + 1);
