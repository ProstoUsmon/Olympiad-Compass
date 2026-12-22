/**
 * Turns a plan into a dated calendar: for each day, the study sessions, the topic
 * each one covers and the materials to use. Pure, so it can be tested.
 *
 * - Each subject studies one topic per week, in the order of its phase's list.
 *   When the list runs out it starts again, marked as review.
 * - Materials come from the resource shelf: first the ones your target olympiads
 *   recommend, at the level that suits the phase, of a kind that suits the session.
 */
import { RESOURCES } from "@/data/resources";
import type { Topic } from "@/data/subjects";
import { addDays, daysBetween, iso, monthOf, weekday, weekStart, yearOf } from "./dates";
import { DAY_KEYS } from "./labels";
import { phaseOn, type Phase, type Plan } from "./planGenerator";
import type { Olympiad, Resource, Stream, SubjectId } from "./types";

export interface Session {
  id: string;
  date: string;
  subject: SubjectId;
  stream: Stream;
  minutes: number;
  phase: Phase["id"];
  /** Week of the phase, from 0. */
  week: number;
  topic: Topic | null;
  /** The topic was already covered once in this phase. */
  review: boolean;
  resources: Resource[];
  /** The olympiad a mock paper or admin task is for. */
  olympiad: Olympiad | null;
}

const LEVELS: Record<Phase["id"], Resource["level"][]> = {
  foundations: ["starter", "core"],
  core: ["core", "starter", "advanced"],
  contest: ["advanced", "core"],
};
const KINDS: Record<Stream, Resource["kind"][]> = {
  theory: ["textbook", "course", "syllabus"],
  drills: ["judge", "archive", "textbook", "course"],
  mocks: ["archive", "judge"],
  admin: ["syllabus", "community", "archive"],
};


/** Up to two materials for a session. The choice rotates by week so the shelf gets used. */
export function materialsFor(subject: SubjectId, stream: Stream, phase: Phase["id"], targets: Olympiad[], week: number): Resource[] {
  const wanted = new Set(targets.filter((o) => o.subjects.includes(subject)).flatMap((o) => o.prep.resources));
  const levels = LEVELS[phase];
  const kinds = KINDS[stream];
  const score = (r: Resource) =>
    (wanted.has(r.id) ? 0 : 6) +
    (levels.includes(r.level) ? levels.indexOf(r.level) * 2 : 12) +
    (kinds.includes(r.kind) ? kinds.indexOf(r.kind) : 20);
  const ranked = RESOURCES.filter((r) => r.subjects.includes(subject)).sort((a, b) => score(a) - score(b) || a.id.localeCompare(b.id));
  const best = ranked.slice(0, 3);
  if (best.length <= 2) return best;
  const lead = best[week % best.length]!;
  return [lead, ...best.filter((r) => r !== lead)].slice(0, 2);
}

/** The topic a subject studies in a given week of a phase. */
export function topicFor(phase: Phase, subject: SubjectId, week: number): { topic: Topic | null; review: boolean } {
  const list = phase.topics.find((g) => g.subject === subject)?.topics ?? [];
  if (list.length === 0) return { topic: null, review: false };
  return { topic: list[week % list.length]!, review: week >= list.length };
}

const targetFor = (targets: Olympiad[], subject: SubjectId) => targets.find((o) => o.primarySubject === subject) ?? targets.find((o) => o.subjects.includes(subject)) ?? null;

export const inPlan = (plan: Plan, date: string) => date >= plan.start && date <= plan.end;

export function sessionsOn(plan: Plan, targets: Olympiad[], date: string): Session[] {
  if (!inPlan(plan, date)) return [];
  const phase = phaseOn(plan, date);
  const week = Math.max(0, Math.floor(daysBetween(phase.start, date) / 7));
  const day = phase.week.find((d) => d.key === DAY_KEYS[weekday(date)]);
  if (!day) return [];
  return day.blocks.map((b, i) => {
    const { topic, review } = b.stream === "theory" || b.stream === "drills" ? topicFor(phase, b.subject, week) : { topic: null, review: false };
    return {
      id: `${date}|${b.subject}|${b.stream}|${i}`,
      date, subject: b.subject, stream: b.stream, minutes: b.minutes,
      phase: phase.id, week, topic, review,
      resources: materialsFor(b.subject, b.stream, phase.id, targets, week),
      olympiad: b.stream === "mocks" || b.stream === "admin" ? targetFor(targets, b.subject) : null,
    };
  });
}

/** The weeks shown for a month: Monday to Sunday, from the week of the 1st to the week of the last day. */
export function monthWeeks(year: number, month: number): string[][] {
  const first = iso(year, month, 1);
  const last = addDays(iso(month === 12 ? year + 1 : year, month === 12 ? 1 : month + 1, 1), -1);
  const weeks: string[][] = [];
  for (let start = weekStart(first); start <= last; start = addDays(start, 7)) weeks.push(Array.from({ length: 7 }, (_, i) => addDays(start, i)));
  return weeks;
}

export const sameMonth = (date: string, year: number, month: number) => yearOf(date) === year && monthOf(date) === month;

