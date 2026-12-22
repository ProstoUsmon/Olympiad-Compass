"use client";
import Link from "next/link";
import { useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Lightbulb, Plus, X } from "lucide-react";
import clsx from "clsx";
import { getOlympiad } from "@/data/olympiads";
import { getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { formatDate, monthTitle } from "@/i18n/format";
import { useT } from "@/i18n/store";
import { addDays, dayOf, monthOf, weekday, yearOf } from "@/lib/dates";
import { DAY_KEYS } from "@/lib/labels";
import { buildMilestones, generatePlan, type Milestone, type Plan } from "@/lib/planGenerator";
import { monthWeeks, sameMonth, sessionsOn } from "@/lib/schedule";
import { toast } from "@/lib/toast";
import { actions, useAppState, useReady, useTargets, useToday } from "@/lib/useAppState";
import type { Olympiad, Profile } from "@/lib/types";
import { DemoProfilesBar } from "../DemoProfilesBar";
import { EditionDate } from "../EditionDate";
import { OlympiadLogo } from "../OlympiadLogo";
import { SubjectIcon } from "../SubjectIcon";
import { Button, ButtonLink, PageHead } from "../ui";

export function PlanView() {
  const { t } = useT();
  const ready = useReady();
  const { profile } = useAppState();
  if (!ready) return <div className="shell"><PageHead title={t.calendar.title} /><div className="min-h-[30rem]" /></div>;
  if (!profile)
    return (
      <div className="shell">
        <PageHead title={t.calendar.title}><p>{t.calendar.needProfile}</p></PageHead>
        <ButtonLink href="/onboarding" tone="primary">{t.nav.setUp}</ButtonLink>
        <div className="mt-10 max-w-4xl"><DemoProfilesBar go="/plan" /></div>
      </div>
    );
  return <Planner profile={profile} />;
}

/** The student's own plan, one day at a time, with a month calendar to look back and ahead. */
function Planner({ profile }: { profile: Profile }) {
  const { t, lang } = useT();
  const c = t.calendar;
  const now = useToday();
  const { planStart, days } = useAppState();
  const targets = useTargets();
  const [date, setDate] = useState(now);
  const [cursor, setCursor] = useState({ year: yearOf(now), month: monthOf(now) });
  const grid = useRef<HTMLDivElement>(null);
  const plan = useMemo(() => generatePlan(profile, targets, planStart ?? now, lang), [profile, targets, planStart, now, lang]);
  const marks = useMemo(() => {
    const byDay = new Map<string, Milestone[]>();
    for (const m of buildMilestones(profile, targets, addDays(now, -31), addDays(now, 730), lang)) byDay.set(m.date, [...(byDay.get(m.date) ?? []), m]);
    return byDay;
  }, [profile, targets, now, lang]);

  const select = (d: string, focus = false) => {
    setDate(d);
    if (!sameMonth(d, cursor.year, cursor.month)) setCursor({ year: yearOf(d), month: monthOf(d) });
    if (focus) requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>(`[data-date="${d}"]`)?.focus());
  };
  const shift = (step: 1 | -1) => {
    const m = cursor.month + step;
    setCursor(m === 0 ? { year: cursor.year - 1, month: 12 } : m === 13 ? { year: cursor.year + 1, month: 1 } : { year: cursor.year, month: m });
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    select(addDays(date, step), true);
  };
  const weeks = monthWeeks(cursor.year, cursor.month);
  // One day must always be reachable with Tab, also when the chosen day is in another month.
  const anchor = weeks.flat().includes(date) ? date : weeks.flat().find((d) => sameMonth(d, cursor.year, cursor.month));

  return (
    <div className="shell">
      <PageHead title={c.title}><p>{c.lead}</p></PageHead>
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <DayPlan key={date} date={date} plan={plan} targets={targets} marks={marks.get(date) ?? []} />

        <section aria-label={monthTitle(cursor.month, lang)} className="min-w-0">
          <div className="mb-3 flex items-center gap-1">
            <h2 className="mr-auto text-xl" aria-live="polite">{monthTitle(cursor.month, lang)} {cursor.year}</h2>
            <Button tone="ghost" onClick={() => { setDate(now); setCursor({ year: yearOf(now), month: monthOf(now) }); }}>{c.today}</Button>
            <Button tone="ghost" className="size-11 px-0!" aria-label={c.prev} onClick={() => shift(-1)}><ChevronLeft aria-hidden className="size-5" /></Button>
            <Button tone="ghost" className="size-11 px-0!" aria-label={c.next} onClick={() => shift(1)}><ChevronRight aria-hidden className="size-5" /></Button>
          </div>
          <div ref={grid} onKeyDown={onKey} className="overflow-hidden rounded-xl border border-line">
            <div aria-hidden className="grid grid-cols-7 bg-wash py-2 text-center text-sm text-soft">{DAY_KEYS.map((d) => <span key={d}>{t.days[d].short}</span>)}</div>
            {weeks.map((week) => (
              <div key={week[0]} className="grid grid-cols-7 border-t border-line">
                {week.map((d) => {
                  const list = days[d] ?? [];
                  const done = list.filter((x) => x.done).length;
                  const events = marks.get(d) ?? [];
                  return (
                    <button
                      key={d} type="button" data-date={d} aria-pressed={d === date} aria-current={d === now ? "date" : undefined} tabIndex={d === anchor ? 0 : -1} onClick={() => select(d)}
                      aria-label={[formatDate(d, lang), list.length > 0 && c.doneOf(done, list.length), ...events.map((m) => m.title)].filter(Boolean).join(". ")}
                      className={clsx("flex min-h-14 flex-col items-center gap-1 pt-1.5 transition-colors", d === date ? "bg-course-soft" : "hover:bg-wash", !sameMonth(d, cursor.year, cursor.month) && "opacity-45")}
                    >
                      <span className={clsx("num grid size-7 place-items-center rounded-full text-[0.9375rem]", d === now ? "bg-course font-semibold text-course-ink" : d === date && "font-semibold text-course")}>{dayOf(d)}</span>
                      <span aria-hidden className="flex h-2 items-center gap-1">
                        {list.length > 0 && <span className={clsx("h-1.5 w-4 rounded-full", done === list.length ? "bg-water" : "bg-line-strong")} />}
                        {events.length > 0 && <span className="size-2 rounded-full bg-gold" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
            <li className="flex items-center gap-2"><span aria-hidden className="h-1.5 w-4 rounded-full bg-water" />{t.common.done}</li>
            <li className="flex items-center gap-2"><span aria-hidden className="size-2 rounded-full bg-gold" />{c.onDay}</li>
          </ul>

          <h2 className="mt-10 mb-3 text-xl">{c.chosen}</h2>
          {targets.length === 0 ? (
            <p className="text-soft">{c.chosenEmpty}</p>
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {targets.map((o) => (
                <li key={o.slug} className="flex items-center gap-3 py-2.5">
                  <OlympiadLogo o={o} size={40} />
                  <span className="min-w-0 flex-1">
                    <Link href={`/olympiad/${o.slug}`} className="link font-semibold">{o.shortName}</Link>
                    <span className="block text-sm text-soft"><EditionDate olympiad={o} now={now} /></span>
                  </span>
                  <button type="button" onClick={() => { actions.toggleTarget(o.slug); toast(t.toast.removed(o.shortName)); }} className="grid size-11 place-items-center rounded-lg text-soft hover:bg-wash hover:text-ink">
                    <X aria-hidden className="size-4" /><span className="sr-only">{c.remove1(o.shortName)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <ButtonLink href="/explore" className="mt-4">{c.choose}</ButtonLink>
        </section>
      </div>
    </div>
  );
}

function DayPlan({ date, plan, targets, marks }: { date: string; plan: Plan; targets: Olympiad[]; marks: Milestone[] }) {
  const { t, lang } = useT();
  const c = t.calendar;
  const tasks = useAppState().days[date] ?? [];
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const done = tasks.filter((x) => x.done).length;
  const ideas = sessionsOn(plan, targets, date);

  const add = (e: FormEvent) => {
    e.preventDefault();
    actions.addTask(date, text);
    setText("");
    input.current?.focus();
  };

  return (
    <section className="enter min-w-0">
      <p className="font-medium text-course">{t.days[DAY_KEYS[weekday(date)]!].label}</p>
      <h2>{formatDate(date, lang)}</h2>

      {marks.length > 0 && (
        <ul className="mt-4 space-y-2" aria-label={c.onDay}>
          {marks.map((m) => {
            const o = m.slug ? getOlympiad(m.slug) : undefined;
            return (
              <li key={m.id} className="flex items-start gap-3 rounded-xl bg-land-soft p-3 text-land-ink">
                {o && <OlympiadLogo o={o} size={36} />}
                <span><span className="block font-semibold">{m.title}</span><span className="block text-sm">{m.detail}</span></span>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-6 flex items-baseline justify-between gap-4">
        <h3>{c.myTasks}</h3>
        {tasks.length > 0 && <p className="num text-soft" aria-live="polite">{c.doneOf(done, tasks.length)}</p>}
      </div>
      <form onSubmit={add} className="mt-3 flex gap-2">
        <input ref={input} className="field" value={text} maxLength={200} aria-label={c.myTasks} placeholder={c.placeholder} disabled={tasks.length >= 30} onChange={(e) => setText(e.target.value)} />
        <Button type="submit" tone="primary" disabled={!text.trim() || tasks.length >= 30}><Plus aria-hidden className="size-4" />{c.add}</Button>
      </form>
      {tasks.length >= 30 && <p className="mt-2 text-sm text-soft">{c.full}</p>}
      {tasks.length === 0 ? (
        <p className="mt-4 text-soft">{c.empty}</p>
      ) : (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {tasks.map((x) => (
            <li key={x.id} className="flex items-center gap-2">
              <label className="flex min-h-12 flex-1 cursor-pointer items-center gap-3 py-2">
                <input type="checkbox" className="tick size-5 shrink-0 accent-(--course)" checked={x.done} onChange={() => actions.toggleTask(date, x.id)} />
                <span className={clsx("min-w-0 break-words", x.done && "text-soft line-through")}>{x.text}</span>
              </label>
              <button type="button" onClick={() => actions.removeTask(date, x.id)} className="grid size-11 shrink-0 place-items-center rounded-lg text-soft hover:bg-wash hover:text-stop"><X aria-hidden className="size-4" /><span className="sr-only">{c.remove(x.text)}</span></button>
            </li>
          ))}
        </ul>
      )}

      {ideas.length > 0 && (
        <details className="mt-8 rounded-xl border border-line">
          <summary className="flex min-h-12 cursor-pointer items-center gap-2 px-4 font-medium"><Lightbulb aria-hidden className="size-4 text-ochre" />{c.ideas}</summary>
          <div className="border-t border-line px-4 pt-3 pb-4">
            <p className="text-sm text-soft">{c.ideasHint}</p>
            <ul className="mt-1 divide-y divide-line">
              {ideas.map((s) => {
                const what = s.topic ? pick(s.topic.title, lang) : (s.olympiad?.shortName ?? "");
                const line = `${pick(getSubject(s.subject).short, lang)}, ${t.streams[s.stream].label.toLowerCase()}${what && `: ${what}`}`;
                return (
                  <li key={s.id} className="py-3">
                    <div className="flex items-start gap-3">
                      <SubjectIcon id={s.subject} className="mt-1 size-5 shrink-0 text-course" />
                      <p className="flex-1 font-medium">{line}{s.review && <span className="font-normal text-soft"> ({c.review})</span>}</p>
                      <Button tone="quiet" className="size-10 min-h-10 shrink-0 px-0!" title={c.useIdea} onClick={() => { actions.addTask(date, line); toast(c.added); }}><Plus aria-hidden className="size-4" /><span className="sr-only">{c.useIdea}: {line}</span></Button>
                    </div>
                    {s.resources.length > 0 && (
                      <p className="mt-1 pl-8 text-sm text-soft">
                        {c.materials}: {s.resources.map((r, i) => <span key={r.id}>{i > 0 && ", "}{r.url ? <a href={r.url} target="_blank" rel="noreferrer noopener" className="link">{r.title}<ArrowUpRight aria-hidden className="inline size-3.5" /></a> : r.title}</span>)}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </details>
      )}
    </section>
  );
}
