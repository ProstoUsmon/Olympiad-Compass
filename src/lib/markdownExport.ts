import { countryName } from "@/data/countries";
import { getSubject } from "@/data/subjects";
import { pick, type Lang } from "@/i18n/core";
import { dict } from "@/i18n/dicts";
import { formatDate, formatRange, hours } from "@/i18n/format";
import { ruleText } from "./describe";
import { matchOne } from "./matchingEngine";
import type { Plan } from "./planGenerator";
import type { AppState, Olympiad, Profile } from "./types";

/** Keeps typed text from turning into Markdown structure. */
const safe = (text: string) => text.replace(/[\r\n]+/g, " ").replace(/([\\`*_{}[\]<>|#])/g, "\\$1");

export function buildMarkdown(profile: Profile, targets: Olympiad[], plan: Plan, state: Pick<AppState, "topicsDone" | "milestonesDone">, now: string, lang: Lang = "en"): string {
  const d = dict(lang);
  const t = d.planText.md;
  const out: string[] = [];
  const line = (...text: string[]) => out.push(...text);

  line(`# ${t.title(safe(profile.name))}`, "", t.prepared(formatDate(now, lang)), "");
  line(`## ${t.student}`, "");
  line(`- ${t.school}: ${safe(profile.school.name)} (${d.schoolTypes[profile.school.type]}, ${d.support[profile.school.support].label})`);
  line(`- ${t.ageGrade}: ${profile.age}, ${d.common.gradeN(profile.grade)}`);
  line(`- ${t.location}: ${[safe(profile.region), countryName(profile.country, lang)].filter(Boolean).join(", ")}`);
  line(`- ${t.level}: ${d.levels[profile.level].label}`);
  line(`- ${t.subjects}: ${[profile.primarySubject, ...profile.secondarySubjects].map((s) => pick(getSubject(s).name, lang)).join(", ")}`);
  line(`- ${t.time}: ${t.timeValue(hours(plan.weeklyMinutes, lang), d.horizons[profile.horizon])}`);
  if (profile.handle) line(`- ${t.contact}: ${safe(profile.handle)}`);

  line("", `## ${t.targets}`, "");
  if (targets.length === 0) line(t.noTargets);
  for (const o of targets) {
    const m = matchOne(profile, o, now, lang);
    const v = o.verification;
    line(`### ${pick(o.name, lang)} (${o.shortName})`, "");
    line(`- ${t.match}: ${m.score} ${t.of100}`);
    line(`- ${t.entry}: ${d.formats[o.entryFormat].label}`);
    line(`- ${t.rule}: ${ruleText(o, lang)}`);
    line(`- ${t.nextStep}: ${m.nextStep}`);
    line(`- ${t.data}: ${d.status[v.status].label}${v.lastVerifiedDate ? `, ${formatDate(v.lastVerifiedDate, lang)}` : ""}${o.website ? `. ${t.site}: <${o.website}>` : ""}`);
    line("");
  }

  line(`## ${t.phases}`, "");
  for (const p of plan.phases) {
    const phase = d.planText.phases[p.id];
    line(`### ${phase.title}: ${formatRange(p.start, p.end, lang)} (${t.weeks(p.weeks)})`, "", phase.goal, "");
    line(`| ${t.day} | ${t.plan} |`, "| --- | --- |");
    for (const day of p.week) {
      const blocks = day.blocks.map((b) => `${d.streams[b.stream].short} ${b.stream === "admin" ? "" : `(${pick(getSubject(b.subject).short, lang)}) `}${hours(b.minutes, lang)}`).join(", ");
      line(`| ${d.days[day.key].label} | ${blocks || (day.load === "blocked" ? t.blocked : t.rest)} |`);
    }
    line("");
    for (const g of p.topics) {
      line(`**${pick(getSubject(g.subject).name, lang)}**`, "");
      for (const topic of g.topics) line(`- [${state.topicsDone.includes(topic.id) ? "x" : " "}] ${pick(topic.title, lang)}`);
      line("");
    }
  }

  line(`## ${t.dates}`, "");
  if (plan.milestones.length === 0) line(t.noDates);
  for (const m of plan.milestones) line(`- [${state.milestonesDone.includes(m.id) ? "x" : " "}] ${formatDate(m.date, lang)}: ${m.title} (${t.certainty[m.certainty]}). ${m.detail}`);

  line("", "---", "", d.app.disclaimer, "");
  return out.join("\n");
}
