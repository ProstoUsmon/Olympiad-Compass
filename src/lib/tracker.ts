import { addDays, daysBetween, weekStart, weekday } from "./dates";
import { DAY_KEYS } from "./labels";
import type { ErrorEntry, ErrorReason, Profile, StudyLog } from "./types";

export interface Progress {
  weekMinutes: number;
  streak: number;
  pace: { state: "none" | "ahead" | "on_track" | "behind"; ratio: number };
}

/**
 * Days in a row with study logged. Blocked days are skipped, not counted as
 * missed. Today only counts once something is logged, so a streak is not
 * "broken" in the morning.
 */
export function streakOn(logs: StudyLog[], profile: Profile, now: string): number {
  const days = new Set(logs.map((l) => l.date));
  let streak = 0;
  for (let i = 0; i < 730; i++) {
    const date = addDays(now, -i);
    if (days.has(date)) streak++;
    else if (i === 0 || profile.days[DAY_KEYS[weekday(date)]!] === "blocked") continue;
    else break;
  }
  return streak;
}

export function progressOn(logs: StudyLog[], profile: Profile, targetMinutes: number, planStart: string, now: string): Progress {
  const monday = weekStart(now);
  const weekMinutes = logs.filter((l) => l.date >= monday && l.date <= now).reduce((s, l) => s + l.minutes, 0);

  const from = [addDays(now, -27), planStart].sort()[1]!;
  const span = Math.max(1, daysBetween(from, now) + 1);
  const done = logs.filter((l) => l.date >= from && l.date <= now).reduce((s, l) => s + l.minutes, 0);
  const expected = (targetMinutes * span) / 7;
  const ratio = expected > 0 ? done / expected : 0;

  const pace: Progress["pace"] =
    logs.length === 0 ? { state: "none", ratio: 0 } : ratio >= 1.1 ? { state: "ahead", ratio } : ratio >= 0.8 ? { state: "on_track", ratio } : { state: "behind", ratio };

  return { weekMinutes, streak: streakOn(logs, profile, now), pace };
}

export function errorCounts(errors: ErrorEntry[]): { reason: ErrorReason; count: number }[] {
  const counts: Record<ErrorReason, number> = { concept_gap: 0, misread: 0, slip: 0, time_pressure: 0 };
  for (const e of errors) counts[e.reason]++;
  return (Object.entries(counts) as [ErrorReason, number][]).map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count);
}

