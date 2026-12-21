"use client";
import { useState } from "react";
import clsx from "clsx";
import { getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { formatRange, formatShort, hours } from "@/i18n/format";
import { yearOf } from "@/lib/dates";
import { phaseOn, type Milestone, type Phase, type Plan } from "@/lib/planGenerator";
import { actions, useAppState } from "@/lib/useAppState";
import type { Stream } from "@/lib/types";
import { Check, Tag } from "./ui";

const STREAM_LOOK: Record<Stream, string> = {
  theory: "border-water bg-water-soft",
  drills: "border-course bg-course-soft",
  mocks: "border-land bg-land-soft",
  admin: "border-line-strong bg-wash",
};
const STREAMS: Stream[] = ["theory", "drills", "mocks", "admin"];

export function StudyPlannerBoard({ plan, now }: { plan: Plan; now: string }) {
  const { t, lang } = useT();
  const p = t.planPage;
  const [chosen, setChosen] = useState<Phase["id"] | null>(null);
  const { topicsDone } = useAppState();
  const active = phaseOn(plan, now);
  const phase = plan.phases.find((x) => x.id === (chosen ?? active.id))!;
  const total = plan.phases.reduce((s, x) => s + x.weeks, 0);

  return (
    <div>
      <div role="group" aria-label={p.phases} className="flex flex-col gap-1 sm:flex-row">
        {plan.phases.map((x) => {
          const on = x.id === phase.id;
          return (
            <button
              key={x.id} type="button" aria-pressed={on} onClick={() => setChosen(x.id)}
              style={{ flexGrow: Math.max(x.weeks, total * 0.2), flexBasis: 0 }}
              className={clsx("rounded-lg px-4 py-3 text-left transition-colors", on ? "bg-course text-course-ink" : "bg-wash hover:bg-course-soft")}
            >
              <span className="block font-semibold">{t.planText.phases[x.id].title}{x.id === active.id && <span className="font-normal"> ({p.now})</span>}</span>
              <span className={clsx("block text-sm num", !on && "text-soft")}>{formatRange(x.start, x.end, lang)}</span>
            </button>
          );
        })}
      </div>

      <div key={phase.id} className="enter">
        <p className="mt-5 max-w-[65ch] text-lg">{t.planText.phases[phase.id].goal}</p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem] text-soft">
          {STREAMS.map((s) => (
            <li key={s} className="flex items-center gap-2"><span aria-hidden className={clsx("size-3 rounded-sm border-2", STREAM_LOOK[s])} />{t.streams[s].label} <span className="num">{phase.mix[s]}%</span></li>
          ))}
        </ul>

        <h3 className="mt-8 mb-3">{p.week}</h3>
        <div className="grid gap-x-3 gap-y-0 lg:grid-cols-7">
          {phase.week.map((d) => (
            <div key={d.key} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-3 border-t border-line py-3 lg:block">
              <p className="font-medium">{t.days[d.key].short}<span className="block text-sm font-normal text-soft num">{d.minutes > 0 ? hours(d.minutes, lang) : d.load === "blocked" ? p.blocked : p.rest}</span></p>
              <ul className="space-y-1.5 lg:mt-3">
                {d.blocks.map((b, i) => (
                  <li key={i} className={clsx("rounded-md border-l-4 px-2.5 py-1.5 text-sm leading-snug", STREAM_LOOK[b.stream])}>
                    <span className="block font-medium">{t.streams[b.stream].short}</span>
                    <span className="num">{hours(b.minutes, lang)}</span>{b.stream !== "admin" && `, ${pick(getSubject(b.subject).short, lang)}`}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <h3 className="mt-10 mb-1">{p.topics}</h3>
        <p className="mb-4 text-soft">{p.topicsHint}</p>
        <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
          {phase.topics.map((g) => {
            const done = g.topics.filter((x) => topicsDone.includes(x.id)).length;
            return (
              <fieldset key={g.subject}>
                <legend className="font-medium">{pick(getSubject(g.subject).name, lang)} <span className="num font-normal text-soft">{p.doneOf(done, g.topics.length)}</span></legend>
                <div className="mt-1 divide-y divide-line border-y border-line">
                  {g.topics.map((x) => <Check key={x.id} checked={topicsDone.includes(x.id)} onChange={() => actions.toggleTopic(x.id)}>{pick(x.title, lang)}</Check>)}
                </div>
              </fieldset>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function MilestoneList({ milestones }: { milestones: Milestone[] }) {
  const { t, lang } = useT();
  const p = t.planPage;
  const { milestonesDone } = useAppState();
  const [all, setAll] = useState(false);
  if (milestones.length === 0) return <p className="text-soft">{p.noDates}</p>;
  const shown = all ? milestones : milestones.slice(0, 8);
  return (
    <>
      <ol>
        {shown.map((m) => (
          <li key={m.id} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-4 border-t border-line py-3">
            <p className="num leading-snug"><span className="font-semibold">{formatShort(m.date, lang)}</span><span className="block text-sm text-soft">{yearOf(m.date)}</span></p>
            <div className="-mt-2">
              <Check checked={milestonesDone.includes(m.id)} onChange={() => actions.toggleMilestone(m.id)}>{m.title}</Check>
              <p className="-mt-2.5 pl-7.5 text-[0.9375rem] text-soft">{m.detail}{" "}
                {m.certainty === "official" ? <Tag tone="course">{p.official}</Tag> : m.certainty === "reported" ? <Tag tone="ochre">{p.notOfficial}</Tag> : null}
              </p>
            </div>
          </li>
        ))}
      </ol>
      {milestones.length > 8 && <button type="button" onClick={() => setAll(!all)} className="link mt-2 min-h-11">{all ? p.fewer : p.showAll(milestones.length)}</button>}
    </>
  );
}
