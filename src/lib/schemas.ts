/**
 * Every shape in the app is defined once, here, as a Zod schema.
 * `types.ts` infers the TypeScript types from these, so the data, the JSON
 * import and the validation script can never drift apart.
 */
import { z } from "zod";

export const SUBJECT_IDS = [
  "mathematics", "physics", "chemistry", "informatics", "biology", "astronomy", "junior-science",
  "earth-science", "ai", "philosophy", "geography", "linguistics", "economics",
] as const;

export const subjectIdSchema = z.enum(SUBJECT_IDS);
export const levelSchema = z.enum(["foundation", "olympiad_novice", "national_contender", "international_track"]);
export const schoolTypeSchema = z.enum(["specialized_stem", "public_general", "private_school", "lyceum_gymnasium", "homeschool"]);
export const supportSchema = z.enum(["active_team", "teacher_only", "self_study"]);
export const horizonSchema = z.enum(["6_months", "1_year", "multi_year"]);
export const dayLoadSchema = z.enum(["free", "light", "blocked"]);
export const entryFormatSchema = z.enum(["individual_open", "school_team_nominated", "national_selection_only", "hybrid_qualifier"]);
export const categorySchema = z.enum(["global_flagship", "regional_major", "prestigious_invitational", "feeder"]);
export const verificationStatusSchema = z.enum(["verified", "needs_review", "unverified_template"]);
export const modeSchema = z.enum(["in_person", "online", "hybrid"]);
export const regionSchema = z.enum([
  "central_asia", "asia_pacific", "south_asia", "middle_east", "eastern_europe", "europe", "africa", "north_america", "latin_america",
]);

/* Keys for text that repeats across records. The dictionaries translate them. */
export const WIN_KEYS = ["registration", "school_round", "national_rounds", "selection", "camp", "final", "invitations", "online_rounds", "open_round", "qualifier", "results"] as const;
export const ROUND_KEYS = ["day1", "day2", "theory", "practical", "experiment", "paper", "contest", "individual", "team", "essay", "written", "fieldwork", "multimedia", "online", "observation", "data", "mcq", "oral"] as const;
export const PART_KEYS = ["proof", "theory", "lab", "coding", "essay", "mcq", "data", "observation", "field", "research", "debate", "team", "case", "finance", "knowledge", "practical", "written", "multimedia", "economics", "model", "short"] as const;
export const OQ_KEYS = ["dates", "host", "age_rule", "team_size", "weights", "fees", "countries", "uz_route", "official_site", "entry_route", "deadline", "running", "format", "guests"] as const;
export const FUNNELS = ["national", "open", "online", "invitation", "school"] as const;

/** A calendar date, and a real one: 2027-02-30 is rejected. */
export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
  .refine((value) => {
    const d = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
  }, "Not a real calendar date");

const httpUrlSchema = z.url({ protocol: /^https?$/ });
const monthSchema = z.number().int().min(1).max(12);
const text = z.string().trim().min(1);
/** Text in English, Russian and Uzbek. All three are required. */
export const tSchema = z.object({ en: text, ru: text, uz: text });
const keyOrText = <K extends readonly [string, ...string[]]>(keys: K) => z.union([z.enum(keys), tSchema]);

/* ------------------------------- Olympiads ------------------------------- */

export const eligibilitySchema = z.object({
  /** Inclusive ages on the cutoff date. null means no limit we know of. */
  ageMin: z.number().int().min(5).max(25).nullable(),
  ageMax: z.number().int().min(5).max(25).nullable(),
  cutoff: z.object({ month: monthSchema, day: z.number().int().min(1).max(31) }).nullable(),
  gradeMin: z.number().int().min(1).max(13).nullable(),
  gradeMax: z.number().int().min(1).max(13).nullable(),
  noUniversity: z.boolean(),
  girlsOnly: z.boolean(),
  /** Passport, residence or prior-participation rules. */
  notes: z.array(tSchema),
});

export const accessSchema = z.object({
  scope: z.enum(["global", "regional", "country"]),
  regions: z.array(regionSchema),
  countries: z.array(z.string().length(2)),
  guests: z.boolean(),
  note: tSchema.nullable(),
});

export const teamSchema = z.object({
  kind: z.enum(["individual", "team", "mixed"]),
  per: z.enum(["country", "team", "school", "none"]),
  min: z.number().int().min(1).nullable(),
  max: z.number().int().min(1).nullable(),
  teams: z.number().int().min(1).nullable(),
  note: tSchema.nullable(),
});

export const calendarWindowSchema = z.object({
  kind: z.enum(["registration", "qualifier", "camp", "final"]),
  label: keyOrText(WIN_KEYS),
  startMonth: monthSchema,
  endMonth: monthSchema,
  note: tSchema.nullable(),
});

/** A dated edition. Only `official` dates may be presented as confirmed. */
export const editionSchema = z
  .object({
    start: isoDateSchema,
    end: isoDateSchema,
    place: tSchema,
    confidence: z.enum(["official", "reported"]),
    sourceUrl: httpUrlSchema,
    checkedOn: isoDateSchema,
  })
  .refine((d) => d.start <= d.end, "Edition ends before it starts");

export const roundSchema = z.object({
  name: keyOrText(ROUND_KEYS),
  hours: z.number().positive().nullable(),
  length: tSchema.nullable(),
  detail: tSchema,
});

export const examSchema = z.object({
  rounds: z.array(roundSchema).min(1),
  /** Share of the final result, in percent. Must total 100. */
  weighting: z.array(z.object({ part: z.enum(PART_KEYS), percent: z.number().min(1).max(100) })).min(1),
  estimate: z.boolean(),
  tools: tSchema,
});

export const checkedClaimSchema = z.object({
  /** Kept in English: it paraphrases an English source. */
  claim: text,
  sourceUrl: httpUrlSchema,
  sourceType: z.enum(["official", "official_copy", "secondary"]),
  checkedOn: isoDateSchema,
});

export const verificationSchema = z.object({
  status: verificationStatusSchema,
  lastVerifiedDate: isoDateSchema.nullable(),
  /** The document or page that was read. */
  sourceUrl: httpUrlSchema,
  /** opened = read during verification; not_opened = believed right, never loaded; reference = not the organiser's own site. */
  urlStatus: z.enum(["opened", "not_opened", "reference"]),
  /** Kept in English, like the sources. */
  sourceNotes: text,
  checkedClaims: z.array(checkedClaimSchema),
  openQuestions: z.array(keyOrText(OQ_KEYS)),
});

const funnelStepSchema = z.object({ stage: tSchema, detail: tSchema });

export const olympiadSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    shortName: text,
    name: tSchema,
    primarySubject: subjectIdSchema,
    subjects: z.array(subjectIdSchema).min(1),
    category: categorySchema,
    mode: modeSchema,
    summary: tSchema,
    entryFormat: entryFormatSchema,
    eligibility: eligibilitySchema,
    access: accessSchema,
    levels: z.object({ entry: levelSchema, ideal: levelSchema }),
    team: teamSchema,
    registersWith: z.enum(["student", "school", "national_body"]),
    registerNote: tSchema.nullable(),
    steps: z.array(tSchema).min(1),
    funnel: z.union([z.enum(FUNNELS), z.array(funnelStepSchema).min(2)]),
    calendar: z.object({ windows: z.array(calendarWindowSchema).min(1), editions: z.array(editionSchema) }),
    exam: examSchema,
    outcomes: z.object({ awards: tSchema, value: tSchema, people: tSchema }),
    prep: z.object({
      resources: z.array(text).min(1),
      intensity: z.enum(["light", "steady", "heavy", "extreme"]),
      hours: z.tuple([z.number().min(0), z.number().min(0)]),
    }),
    counterparts: z.array(text),
    /** Home page of the organiser. Its icon is used as the logo. null = none confirmed. */
    website: httpUrlSchema.nullable(),
    verification: verificationSchema,
  })
  .superRefine((o, ctx) => {
    const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
    if (!o.subjects.includes(o.primarySubject)) issue(["subjects"], "subjects must include primarySubject");
    const total = o.exam.weighting.reduce((sum, w) => sum + w.percent, 0);
    if (total !== 100) issue(["exam", "weighting"], `weighting totals ${total}, not 100`);
    const { ageMin, ageMax, gradeMin, gradeMax } = o.eligibility;
    if (ageMin !== null && ageMax !== null && ageMin > ageMax) issue(["eligibility"], "ageMin is above ageMax");
    if (gradeMin !== null && gradeMax !== null && gradeMin > gradeMax) issue(["eligibility"], "gradeMin is above gradeMax");
    if (o.access.scope === "country" && o.access.countries.length === 0) issue(["access"], "country scope needs at least one country");
    if (o.access.scope === "regional" && o.access.regions.length + o.access.countries.length === 0) issue(["access"], "regional scope needs regions or countries");
    if (o.prep.hours[0] > o.prep.hours[1]) issue(["prep", "hours"], "hours range is reversed");
    for (const [i, r] of o.exam.rounds.entries()) if ((r.hours === null) === (r.length === null)) issue(["exam", "rounds", i], "give hours or length, not both");

    // The promise behind the "verified" badge.
    const v = o.verification;
    if (v.status === "verified") {
      if (!v.lastVerifiedDate) issue(["verification"], "verified needs lastVerifiedDate");
      if (!v.checkedClaims.some((c) => c.sourceType !== "secondary")) issue(["verification"], "verified needs an official checked claim");
    } else {
      if (v.lastVerifiedDate) issue(["verification"], "only verified records carry a date");
      if (v.openQuestions.length === 0) issue(["verification"], "unverified needs an open question");
    }
  });

export const resourceSchema = z.object({
  id: text,
  title: text,
  kind: z.enum(["textbook", "archive", "judge", "syllabus", "course", "community"]),
  subjects: z.array(subjectIdSchema).min(1),
  level: z.enum(["starter", "core", "advanced"]),
  note: tSchema,
  url: httpUrlSchema.nullable(),
});

/* -------------------------------- Profile -------------------------------- */

export const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export const profileSchema = z.object({
  name: z.string().trim().min(1).max(80),
  handle: z.string().trim().max(120),
  age: z.number().int().min(10).max(19),
  /** Optional. With it, age on a cutoff date is exact; without it, the app shows a range. */
  birthMonth: monthSchema.nullable(),
  /** The day `age` was true. Lets a saved profile grow older by itself. */
  ageAsOf: isoDateSchema,
  grade: z.number().int().min(1).max(13),
  school: z.object({ name: z.string().trim().min(2).max(160), type: schoolTypeSchema, support: supportSchema }),
  country: z.string().length(2),
  region: z.string().trim().max(80),
  residency: z.enum(["citizen", "resident_non_citizen", "citizen_abroad"]),
  girlsContests: z.boolean(),
  primarySubject: subjectIdSchema,
  secondarySubjects: z.array(subjectIdSchema).max(2),
  level: levelSchema,
  weeklyHours: z.number().min(3).max(40),
  horizon: horizonSchema,
  days: z.object({ mon: dayLoadSchema, tue: dayLoadSchema, wed: dayLoadSchema, thu: dayLoadSchema, fri: dayLoadSchema, sat: dayLoadSchema, sun: dayLoadSchema }),
});

export const LINK_KINDS = ["telegram", "github", "codeforces", "website", "other"] as const;
export const SPOKEN = ["uz", "ru", "en", "kk", "ky", "tg", "tr", "de", "fr", "es", "zh", "ko", "ar", "other"] as const;

/** Everything a student says about themselves. The photo never leaves this device. */
export const aboutSchema = z.object({
  photo: z.string().max(400_000).startsWith("data:image/").nullable(),
  color: z.number().int().min(0).max(7),
  username: z.string().trim().max(24).regex(/^[a-z0-9_]*$/, "Use a–z, 0–9 and _"),
  bio: z.string().max(300),
  city: z.string().trim().max(80),
  spoken: z.array(z.enum(SPOKEN)).max(8),
  interests: z.array(z.string().trim().min(1).max(30)).max(10),
  goal: z.string().max(200),
  links: z.array(z.object({ kind: z.enum(LINK_KINDS), url: httpUrlSchema })).max(5),
  showInCommunity: z.boolean(),
});

export const achievementSchema = z.object({
  id: text,
  title: z.string().trim().min(1).max(120),
  year: z.number().int().min(2000).max(2100),
  level: z.enum(["school", "district", "region", "national", "international"]),
  result: z.enum(["gold", "silver", "bronze", "honourable", "winner", "participant"]),
  subject: subjectIdSchema.nullable(),
});

/* ---------------------------- Tracker and backup ---------------------------- */

export const streamSchema = z.enum(["theory", "drills", "mocks", "admin"]);
export const errorReasonSchema = z.enum(["concept_gap", "misread", "slip", "time_pressure"]);

export const studyLogSchema = z.object({
  id: text,
  date: isoDateSchema,
  minutes: z.number().int().min(5).max(900),
  stream: streamSchema,
  subject: subjectIdSchema,
  note: z.string().max(300),
});

export const errorEntrySchema = z.object({
  id: text,
  date: isoDateSchema,
  subject: subjectIdSchema,
  problem: z.string().trim().min(1).max(200),
  reason: errorReasonSchema,
  lesson: z.string().max(500),
  fixed: z.boolean(),
});

/** One line of a day's plan, written by the student. */
export const taskSchema = z.object({ id: text, text: z.string().trim().min(1).max(200), done: z.boolean() });

export const EMPTY_ABOUT = {
  photo: null, color: 0, username: "", bio: "", city: "", spoken: [], interests: [], goal: "", links: [], showInCommunity: false,
} satisfies z.infer<typeof aboutSchema>;

export const appStateSchema = z.object({
  schemaVersion: z.literal(3),
  /** Set while a sample profile is on screen. */
  demo: z.string().nullable(),
  profile: profileSchema.nullable(),
  about: aboutSchema,
  achievements: z.array(achievementSchema).max(50),
  targets: z.array(z.string()).max(12),
  compare: z.array(z.string()).max(3),
  planStart: isoDateSchema.nullable(),
  topicsDone: z.array(z.string()),
  milestonesDone: z.array(z.string()),
  logs: z.array(studyLogSchema),
  errors: z.array(errorEntrySchema),
  solved: z.array(z.string()),
  /** The daily plan. Each date has its own list, so a new day starts empty and old days stay. */
  days: z.record(isoDateSchema, z.array(taskSchema).max(30)).default({}),
});

/** Version 2 files are upgraded on read, so nothing a student saved is lost. */
export function migrateState(raw: unknown): unknown {
  if (raw && typeof raw === "object" && (raw as { schemaVersion?: unknown }).schemaVersion === 2) {
    return { about: EMPTY_ABOUT, achievements: [], solved: [], ...(raw as object), schemaVersion: 3 };
  }
  return raw;
}

export const backupSchema = z.object({ app: z.literal("olympiad-compass"), exportedAt: z.string(), state: appStateSchema });
