/**
 * Matches one student with every olympiad in their subjects.
 *
 * Pure and deterministic: same profile, same data, same date and same language
 * give the same answer. Nothing is hidden. An olympiad the student cannot enter
 * still comes back, in the "closed" bucket, with the rule that closes it.
 */
import { OLYMPIADS, getOlympiad } from "@/data/olympiads";
import { NATIONAL_ROUTES, countryName, getCountry } from "@/data/countries";
import { getSubject } from "@/data/subjects";
import { pick, type Lang } from "@/i18n/core";
import { dict } from "@/i18n/dicts";
import { formatDate, monthName } from "@/i18n/format";
import { ageCutoff, firstReachableYear, nextFinal, nextWindow } from "./calendar";
import { ageOn, monthOf, today, yearOf } from "./dates";
import { registersText, ruleText } from "./describe";
import { BUCKET_ORDER, LEVEL_ORDER } from "./labels";
import type { Bucket, Flag, Level, Match, Olympiad, Profile, ScorePart, SubjectId } from "./types";

export { BUCKET_ORDER };
export const SCORE_MAX = { age: 25, level: 30, school: 25, region: 20 } as const;

const rank = (level: Level) => LEVEL_ORDER.indexOf(level);

/* ------------------------------ Age and grade ------------------------------ */

type AgeState = "ok" | "unsure" | "too_young" | "too_old";

function ageStateFor(profile: Profile, o: Olympiad, year: number): AgeState {
  const { ageMin, ageMax } = o.eligibility;
  const age = ageOn(profile, ageCutoff(o, year));
  if (ageMax !== null && age.min > ageMax) return "too_old";
  if (ageMin !== null && age.max < ageMin) return "too_young";
  if ((ageMax !== null && age.max > ageMax) || (ageMin !== null && age.min < ageMin)) return "unsure";
  return "ok";
}

/** School years move on every September. */
export const gradeIn = (profile: Profile, date: string) => {
  const schoolYear = (d: string) => yearOf(d) - (monthOf(d) < 9 ? 1 : 0);
  return profile.grade + schoolYear(date) - schoolYear(profile.ageAsOf);
};

interface AgeResult {
  state: AgeState;
  yearsUntil: number;
  lastYear: number | null;
  part: ScorePart;
  flag: Flag;
}

function checkAge(profile: Profile, o: Olympiad, now: string, lang: Lang): AgeResult {
  const t = dict(lang).engine;
  const { gradeMin, gradeMax, ageMax } = o.eligibility;
  const rule = ruleText(o, lang);
  const final = nextFinal(o, now).start;
  const year = yearOf(final);
  const cutoff = ageCutoff(o, year);
  const age = ageOn(profile, cutoff);
  // Grade rules apply to the school year in which the contest is held.
  const grade = gradeIn(profile, final);
  const ageText = age.min === age.max ? `${age.min}` : t.ageOr(age.min, age.max);

  let state = ageStateFor(profile, o, year);
  if (gradeMax !== null && grade > gradeMax) state = "too_old";
  else if (state !== "too_old" && gradeMin !== null && grade < gradeMin) state = "too_young";

  let yearsUntil = 0;
  if (state === "too_young") {
    const byGrade = gradeMin !== null ? Math.max(0, gradeMin - grade) : 0;
    let byAge = 0;
    while (byAge < 10 && ageStateFor(profile, o, year + byAge) === "too_young") byAge++;
    yearsUntil = Math.max(1, byGrade, byAge);
  }

  // The last edition this student certainly fits, and the last one they might.
  let lastYear: number | null = null;
  let lastPossible: number | null = null;
  if (ageMax !== null && (state === "ok" || state === "unsure")) {
    for (let y = year; y < year + 12 && ageStateFor(profile, o, y) !== "too_old"; y++) {
      lastPossible = y;
      if (ageStateFor(profile, o, y) === "ok") lastYear = y;
    }
  }

  const max = SCORE_MAX.age;
  const label = t.parts.age;
  const youWill = t.youWillBe(ageText, formatDate(cutoff, lang));
  if (state === "too_old") {
    const why = gradeMax !== null && grade > gradeMax ? t.limitGrade(gradeMax) : `${youWill} ${t.limitAge(ageMax ?? 0)}`;
    return {
      state, yearsUntil, lastYear,
      part: { id: "age", label, score: 0, max, reason: why },
      flag: { kind: "stop", title: t.overTitle, detail: `${why} ${t.overDetail}` },
    };
  }
  if (state === "too_young") {
    const score = yearsUntil === 1 ? 12 : yearsUntil === 2 ? 7 : 2;
    const title = t.eligibleIn(yearsUntil);
    return {
      state, yearsUntil, lastYear,
      part: { id: "age", label, score, max, reason: `${title}. ${rule}` },
      flag: { kind: "later", title, detail: `${t.fromEdition(year + yearsUntil)} ${rule}` },
    };
  }
  if (state === "unsure") {
    return {
      state, yearsUntil, lastYear,
      part: { id: "age", label, score: 16, max, reason: `${youWill} ${t.addBirthMonth}` },
      flag: { kind: "check", title: t.closeTitle, detail: `${youWill} ${rule}` },
    };
  }
  let tail = "";
  if (lastYear !== null && lastPossible !== null && lastPossible - year <= 2) {
    if (lastPossible > lastYear) tail = ` ${t.perhaps(lastYear, lastPossible)}`;
    else tail = lastYear === year ? ` ${t.lastEdition}` : ` ${t.upTo(lastYear)}`;
  }
  return {
    state, yearsUntil, lastYear,
    part: { id: "age", label, score: max, max, reason: `${youWill} ${t.insideRule}${tail}` },
    flag: { kind: "ok", title: t.ageFits, detail: `${rule}${tail}` },
  };
}

/* ---------------------------------- Level ---------------------------------- */

function checkLevel(profile: Profile, o: Olympiad, lang: Lang): { gap: number; part: ScorePart } {
  const d = dict(lang);
  const t = d.engine;
  const max = SCORE_MAX.level;
  const you = rank(profile.level);
  const entry = rank(o.levels.entry);
  const ideal = rank(o.levels.ideal);
  const gap = entry - you;
  let score: number;
  let reason: string;
  if (gap >= 1) {
    score = gap === 1 ? 14 : gap === 2 ? 6 : 1;
    reason = t.levelBelow(d.levels[o.levels.entry].label, gap);
  } else if (you >= ideal) {
    const over = you - ideal;
    score = over === 0 ? 30 : over === 1 ? 25 : 16;
    reason = over >= 2 ? t.outgrown : t.levelMatches;
  } else {
    score = ideal - you === 1 ? 19 : 14;
    reason = t.canEnterNow(d.levels[o.levels.ideal].label);
  }
  return { gap, part: { id: "level", label: t.parts.level, score, max, reason } };
}

/* ------------------------------ School entry path ------------------------------ */

function checkSchool(profile: Profile, o: Olympiad, lang: Lang): { part: ScorePart; flag: Flag } {
  const t = dict(lang).engine;
  const max = SCORE_MAX.school;
  const { type, support } = profile.school;
  const homeschool = type === "homeschool";
  const self = o.registersWith === "student";
  const table = {
    individual_open: { active_team: 25, teacher_only: 25, self_study: self ? 25 : 17 },
    hybrid_qualifier: { active_team: 25, teacher_only: 21, self_study: self ? 20 : 14 },
    school_team_nominated: { active_team: 24, teacher_only: 16, self_study: 6 },
    national_selection_only: { active_team: 18, teacher_only: 14, self_study: 9 },
  } as const;

  let score: number = table[o.entryFormat][support];
  if (!self && type === "specialized_stem") score += 2;
  if (!self && homeschool) score -= 5;
  score = Math.max(0, Math.min(max, score));

  const reason = self
    ? t.selfRegister
    : homeschool
      ? t.needHost
      : support === "active_team"
        ? o.entryFormat === "national_selection_only" ? t.teamButSelection : t.teamKnows
        : support === "teacher_only" ? t.oneTeacher : t.nobody;

  const who = registersText(o, lang);
  const flag: Flag = self
    ? { kind: "ok", title: t.enterYourself, detail: who }
    : o.entryFormat === "school_team_nominated" && support === "self_study"
      ? { kind: "check", title: t.mustNominate, detail: who }
      : homeschool
        ? { kind: "check", title: t.findHost, detail: who }
        : { kind: o.entryFormat === "national_selection_only" ? "check" : "ok", title: o.entryFormat === "national_selection_only" ? t.bySelection : t.throughSchool, detail: who };

  return { part: { id: "school", label: t.parts.school, score, max, reason }, flag };
}

/* ------------------------------- Region access ------------------------------- */

export type RegionState = "yes" | "guest" | "no";

/** Whether students living in `country` can take part, before age and level. */
export function regionState(country: string, o: Olympiad): RegionState {
  const c = getCountry(country);
  const { scope, regions, countries, guests } = o.access;
  const inside = scope === "global" || countries.includes(country) || (scope === "regional" && c !== undefined && regions.includes(c.region));
  return inside ? "yes" : guests ? "guest" : "no";
}

function checkRegion(profile: Profile, o: Olympiad, lang: Lang): { state: RegionState; part: ScorePart; flag: Flag } {
  const t = dict(lang).engine;
  const max = SCORE_MAX.region;
  const name = getCountry(profile.country) ? countryName(profile.country, lang) : t.yourCountry;
  const note = o.access.note ? pick(o.access.note, lang) : "";
  const state = regionState(profile.country, o);
  const label = t.parts.region;

  const passport: Flag | null =
    state === "yes" && o.entryFormat !== "individual_open" && profile.residency !== "citizen"
      ? { kind: "check", title: profile.residency === "resident_non_citizen" ? t.passportResident : t.passportAbroad, detail: t.passportDetail }
      : null;

  if (state === "yes") {
    const score = passport ? 14 : o.access.scope === "global" ? max : 18;
    return {
      state,
      part: { id: "region", label, score, max, reason: passport ? t.openButPassport : t.openTo(name) },
      flag: passport ?? { kind: "ok", title: t.openTitle, detail: note || t.openTo(name) },
    };
  }
  if (state === "guest")
    return {
      state,
      part: { id: "region", label, score: 8, max, reason: t.guestReason(name) },
      flag: { kind: "check", title: t.guestTitle, detail: `${note ? `${note} ` : ""}${t.guestAsk(name)}` },
    };
  return {
    state,
    part: { id: "region", label, score: 0, max, reason: t.notOpenReason(name) },
    flag: { kind: "stop", title: t.notOpenTitle(name), detail: note || t.notOpenReason(name) },
  };
}

/* ---------------------------------- Next step ---------------------------------- */

function schoolContact(profile: Profile, subject: string, lang: Lang): string {
  const s = dict(lang).engine.step;
  if (profile.school.type === "homeschool") return s.contactHome;
  if (profile.school.support === "active_team") return s.contactTeam(subject);
  if (profile.school.support === "teacher_only") return s.contactTeacher(subject);
  return s.contactDeputy(subject);
}

/** A linked contest this student can really enter: right age, right country. */
function openPartner(profile: Profile, o: Olympiad, now: string, openOnly: boolean): Olympiad | undefined {
  return o.counterparts
    .map(getOlympiad)
    .find(
      (c): c is Olympiad =>
        c !== undefined &&
        (!openOnly || c.entryFormat === "individual_open" || c.entryFormat === "hybrid_qualifier") &&
        (!c.eligibility.girlsOnly || profile.girlsContests) &&
        regionState(profile.country, c) === "yes" &&
        ["ok", "unsure"].includes(checkAge(profile, c, now, "en").state),
    );
}

function nextStepFor(profile: Profile, o: Olympiad, bucket: Bucket, age: AgeResult, now: string, lang: Lang): string {
  const s = dict(lang).engine.step;
  const subjectId: SubjectId = o.subjects.includes(profile.primarySubject) ? profile.primarySubject : o.primarySubject;
  const subject = pick(getSubject(subjectId).name, lang);
  const partner = openPartner(profile, o, now, true);
  const alternative = partner ? ` ${s.meanwhile(partner.shortName)}` : "";

  if (bucket === "closed") {
    const other = openPartner(profile, o, now, false);
    return `${s.pastPapers}${other ? ` ${s.lookAt(other.shortName)}` : ""}`;
  }
  if (age.state === "too_young") return `${s.planFor(yearOf(nextFinal(o, now).start) + age.yearsUntil)}${alternative || ` ${s.buildTopics}`}`;

  const entry = o.calendar.windows.find((w) => w.kind === "registration") ?? o.calendar.windows.find((w) => w.kind === "qualifier") ?? o.calendar.windows[0]!;
  const yearRound = entry.startMonth === 1 && entry.endMonth === 12;
  const dates = nextWindow(entry, now);
  const open = dates.start <= now;
  const month = monthName(monthOf(open ? dates.end : dates.start), lang);
  const by = open ? s.nowClosesBy(month) : s.before(month);

  if (o.registersWith === "student") return yearRound ? pick(o.steps[0]!, lang) : `${s.checkDate} ${open ? s.closesBy(month) : s.opensAround(month)}`;

  const route = NATIONAL_ROUTES[profile.country];
  const contact = schoolContact(profile, subject, lang);
  if (route && o.registersWith === "national_body") {
    const grade = gradeIn(profile, now);
    if (grade < route.mainGrades[0]) {
      const junior = o.eligibility.ageMax !== null && o.eligibility.ageMax <= 16;
      if (junior) return s.junior(contact, o.shortName, countryName(profile.country, lang), route.mainGrades[0]);
      return `${s.mainFrom(route.mainGrades[0])} ${partner ? s.untilThen(partner.shortName) : s.foundations}`;
    }
    if (o.entryFormat === "national_selection_only") return s.schoolStage(contact, pick(route.stages[0]!.when, lang));
  }
  if (o.registersWith === "national_body") return s.whoSelects(contact, o.shortName, by);
  return s.aboutRegistration(contact, o.shortName, by);
}

/* ----------------------------------- Match ----------------------------------- */

export function matchOne(profile: Profile, o: Olympiad, now = today(), lang: Lang = "en"): Match {
  const t = dict(lang).engine;
  const age = checkAge(profile, o, now, lang);
  const level = checkLevel(profile, o, lang);
  const school = checkSchool(profile, o, lang);
  const region = checkRegion(profile, o, lang);
  const flags: Flag[] = [age.flag, region.flag, school.flag];

  const wrongDivision = o.eligibility.girlsOnly && !profile.girlsContests;
  if (wrongDivision) flags.unshift({ kind: "stop", title: t.girlsTitle, detail: t.girlsDetail });

  const closed = wrongDivision || age.state === "too_old" || region.state === "no";

  if (!closed && age.state !== "too_young") {
    const reach = firstReachableYear(o, now);
    if (reach.seasonUnderWay && o.entryFormat !== "individual_open") flags.push({ kind: "check", title: t.seasonTitle, detail: t.seasonDetail(reach.year) });
  }
  for (const text of o.eligibility.notes) flags.push({ kind: "check", title: t.alsoNote, detail: pick(text, lang) });

  const parts = [age.part, level.part, school.part, region.part];
  const sum = parts.reduce((total, p) => total + p.score, 0);

  let cap: Match["cap"] = null;
  if (closed && sum > 20) cap = { value: 20, reason: t.capClosed };
  else {
    // Being old enough, or good enough, cannot be made up for by living in the right place.
    const limits: NonNullable<Match["cap"]>[] = [];
    if (age.state === "too_young") {
      const value = age.yearsUntil === 1 ? 60 : 40;
      limits.push({ value, reason: t.capAge(value) });
    }
    if (level.gap >= 1) {
      const value = level.gap === 1 ? 60 : 35;
      limits.push({ value, reason: t.capLevel(value, dict(lang).levels[o.levels.entry].label) });
    }
    const lowest = limits.sort((a, b) => a.value - b.value)[0];
    if (lowest && sum > lowest.value) cap = lowest;
  }

  let bucket: Bucket;
  if (closed) bucket = "closed";
  else if (o.category === "global_flagship") bucket = "flagship";
  else if (age.state === "too_young" || level.gap >= 1 || region.state === "guest") bucket = "stretch";
  else if (o.category === "feeder") bucket = "feeders";
  else bucket = school.part.score >= 10 ? "eligible_now" : "stretch";

  return {
    olympiad: o,
    bucket,
    score: cap ? cap.value : sum,
    parts,
    cap,
    flags,
    yearsUntilEligible: age.yearsUntil,
    nextStep: nextStepFor(profile, o, bucket, age, now, lang),
  };
}

/** Every olympiad in the student's subjects. Primary subject first, then by score. */
export function matchAll(profile: Profile, now = today(), pool: Olympiad[] = OLYMPIADS, lang: Lang = "en"): Match[] {
  const aims = [profile.primarySubject, ...profile.secondarySubjects];
  const aimIndex = (o: Olympiad) => Math.min(...o.subjects.map((s) => (aims.includes(s) ? aims.indexOf(s) : 99)));
  return pool
    .filter((o) => o.subjects.some((s) => aims.includes(s)))
    .map((o) => matchOne(profile, o, now, lang))
    .sort((a, b) => aimIndex(a.olympiad) - aimIndex(b.olympiad) || b.score - a.score || a.olympiad.shortName.localeCompare(b.olympiad.shortName));
}

export function groupMatches(matches: Match[]): Record<Bucket, Match[]> {
  const groups: Record<Bucket, Match[]> = { eligible_now: [], feeders: [], stretch: [], flagship: [], closed: [] };
  for (const m of matches) groups[m.bucket].push(m);
  return groups;
}
