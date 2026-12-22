import type { z } from "zod";
import type * as s from "./schemas";

export type SubjectId = z.infer<typeof s.subjectIdSchema>;
export type Level = z.infer<typeof s.levelSchema>;
export type SchoolType = z.infer<typeof s.schoolTypeSchema>;
export type Support = z.infer<typeof s.supportSchema>;
export type Horizon = z.infer<typeof s.horizonSchema>;
export type DayLoad = z.infer<typeof s.dayLoadSchema>;
export type DayKey = (typeof s.DAY_KEYS)[number];
export type EntryFormat = z.infer<typeof s.entryFormatSchema>;
export type Category = z.infer<typeof s.categorySchema>;
export type VerificationStatus = z.infer<typeof s.verificationStatusSchema>;
export type Region = z.infer<typeof s.regionSchema>;
export type Mode = z.infer<typeof s.modeSchema>;
export type WinKey = (typeof s.WIN_KEYS)[number];
export type RoundKey = (typeof s.ROUND_KEYS)[number];
export type PartKey = (typeof s.PART_KEYS)[number];
export type OQKey = (typeof s.OQ_KEYS)[number];
export type FunnelPreset = (typeof s.FUNNELS)[number];
export type Olympiad = z.infer<typeof s.olympiadSchema>;
export type Edition = z.infer<typeof s.editionSchema>;
export type CalendarWindow = z.infer<typeof s.calendarWindowSchema>;
export type Round = z.infer<typeof s.roundSchema>;
export type Resource = z.infer<typeof s.resourceSchema>;
export type Profile = z.infer<typeof s.profileSchema>;
export type About = z.infer<typeof s.aboutSchema>;
export type Achievement = z.infer<typeof s.achievementSchema>;
export type LinkKind = (typeof s.LINK_KINDS)[number];
export type Spoken = (typeof s.SPOKEN)[number];
export type Stream = z.infer<typeof s.streamSchema>;
export type ErrorReason = z.infer<typeof s.errorReasonSchema>;
export type StudyLog = z.infer<typeof s.studyLogSchema>;
export type ErrorEntry = z.infer<typeof s.errorEntrySchema>;
export type Task = z.infer<typeof s.taskSchema>;
export type AppState = z.infer<typeof s.appStateSchema>;

/* Results of the matching engine (computed in the reader's language, never stored). */

export type Bucket = "eligible_now" | "feeders" | "stretch" | "flagship" | "closed";

export interface Flag {
  kind: "ok" | "check" | "later" | "stop";
  title: string;
  detail: string;
}

export interface ScorePart {
  id: "age" | "level" | "school" | "region";
  label: string;
  score: number;
  max: number;
  reason: string;
}

export interface Match {
  olympiad: Olympiad;
  bucket: Bucket;
  score: number;
  parts: ScorePart[];
  /** Set when a hard rule lowered the total below the sum of its parts. */
  cap: { value: number; reason: string } | null;
  flags: Flag[];
  yearsUntilEligible: number;
  nextStep: string;
}
