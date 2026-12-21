"use client";
import { countryName } from "@/data/countries";
import { getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { formatDate, formatRange, hours } from "@/i18n/format";
import { ruleText } from "@/lib/describe";
import { matchOne } from "@/lib/matchingEngine";
import type { Plan } from "@/lib/planGenerator";
import type { Olympiad, Profile } from "@/lib/types";

/** Only appears on paper. */
export function PrintBrief({ profile, targets, plan, now, done }: { profile: Profile; targets: Olympiad[]; plan: Plan; now: string; done: string[] }) {
  const { t, lang } = useT();
  const p = t.planPage;
  const place = [profile.region, countryName(profile.country, lang)].filter(Boolean).join(", ");
  return (
    <div className="hidden print:block">
      <h1>{p.printTitle(profile.name)}</h1>
      <p className="mt-2">{profile.school.name} ({t.schoolTypes[profile.school.type]}, {t.support[profile.school.support].label})</p>
      <p>{p.printLine(profile.age, profile.grade, place, t.levels[profile.level].label, pick(getSubject(profile.primarySubject).name, lang))}</p>
      <p>{hours(plan.weeklyMinutes, lang)} {t.common.perWeek}, {formatRange(plan.start, plan.end, lang)}.{profile.handle && ` ${t.planText.md.contact}: ${profile.handle}.`}</p>

      <h2 className="mt-6 mb-2 border-b border-line pb-1">{t.planText.md.targets}</h2>
      {targets.length === 0 && <p>{t.planText.md.noTargets}</p>}
      {targets.map((o) => {
        const m = matchOne(profile, o, now, lang);
        return (
          <div key={o.slug} className="print-keep mb-3">
            <h3>{pick(o.name, lang)} ({o.shortName})</h3>
            <p>{p.match(m.score)} {t.formats[o.entryFormat].label}. {ruleText(o, lang)}</p>
            <p>{t.cards.nextStep}: {m.nextStep}</p>
            <p className="text-soft">{t.status[o.verification.status].label}{o.verification.lastVerifiedDate && `, ${formatDate(o.verification.lastVerifiedDate, lang)}`}. {o.website ?? o.verification.sourceUrl}</p>
          </div>
        );
      })}

      <h2 className="mt-6 mb-2 border-b border-line pb-1">{t.planText.md.phases}</h2>
      {plan.phases.map((ph) => (
        <div key={ph.id} className="print-keep mb-4">
          <h3>{t.planText.phases[ph.id].title}, {formatRange(ph.start, ph.end, lang)}</h3>
          <p>{t.planText.phases[ph.id].goal}</p>
          <table className="mt-1.5 w-full border-collapse"><tbody>
            {ph.week.filter((d) => d.minutes > 0).map((d) => (
              <tr key={d.key} className="border-t border-line align-top">
                <th scope="row" className="w-28 py-0.5 text-left font-medium">{t.days[d.key].label}</th>
                <td className="py-0.5">{d.blocks.map((b) => `${t.streams[b.stream].short} ${hours(b.minutes, lang)}${b.stream === "admin" ? "" : ` (${pick(getSubject(b.subject).short, lang)})`}`).join(", ")}</td>
              </tr>
            ))}
          </tbody></table>
          {ph.topics.map((g) => <p key={g.subject} className="mt-1.5"><span className="font-medium">{pick(getSubject(g.subject).name, lang)}: </span>{g.topics.map((topic) => `${done.includes(topic.id) ? "☑" : "☐"}\u00a0${pick(topic.title, lang)}`).join("   ")}</p>)}
        </div>
      ))}

      <h2 className="mt-6 mb-2 border-b border-line pb-1">{t.planText.md.dates}</h2>
      <table className="w-full border-collapse"><tbody>
        {plan.milestones.map((m) => (
          <tr key={m.id} className="print-keep border-t border-line align-top">
            <td className="w-36 py-1 num">{formatDate(m.date, lang)}</td>
            <td className="py-1 pr-3">{m.title}</td>
            <td className="w-32 py-1 text-soft">{p.certainty[m.certainty]}</td>
          </tr>
        ))}
      </tbody></table>
      <p className="mt-6 text-soft">{t.app.disclaimer} {p.prepared(formatDate(now, lang))}</p>
    </div>
  );
}
