"use client";
import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { OLYMPIADS } from "@/data/olympiads";
import { SUBJECTS } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { formatShort } from "@/i18n/format";
import { nextFinal, upcomingEditions } from "@/lib/calendar";
import { addDays, daysBetween } from "@/lib/dates";
import { EXPLORE_KEY } from "@/lib/exploreState";
import { groupMatches, matchAll, matchOne } from "@/lib/matchingEngine";
import { buildMilestones } from "@/lib/planGenerator";
import { useAppState, useReady, useTargets, useToday } from "@/lib/useAppState";
import type { Profile, SubjectId } from "@/lib/types";
import { DemoProfilesBar } from "../DemoProfilesBar";
import { EditionDate } from "../EditionDate";
import { GirihWall, Rosette } from "../Girih";
import { OlympiadTile } from "../OlympiadCard";
import { OlympiadLogo } from "../OlympiadLogo";
import { ButtonLink, Ring, useCountUp } from "../ui";

const dated = (now: string) =>
  OLYMPIADS.filter((o) => upcomingEditions(o, now).length > 0).sort((a, b) => nextFinal(a, now).start.localeCompare(nextFinal(b, now).start));

export function HomeView() {
  const { profile } = useAppState();
  const ready = useReady();
  const { t } = useT();
  const h = t.home;
  return (
    <>
      <section className="glaze grid lg:min-h-[34rem] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="flex flex-col justify-between gap-10 px-[clamp(1rem,4vw,2.5rem)] py-8 lg:py-10">
          <h1 className="max-w-[16ch] text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)]">{ready && profile ? h.hello(profile.name) : h.title}</h1>
          {ready && profile ? <Countdown /> : (
            <div>
              <p className="max-w-[48ch] text-xl text-soft">{h.intro(OLYMPIADS.length, SUBJECTS.length)}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href="/onboarding" tone="primary">{h.start}</ButtonLink>
                <ButtonLink href="/explore">{h.browse(OLYMPIADS.length)}</ButtonLink>
              </div>
            </div>
          )}
        </div>
        <div className="relative h-48 border-t-2 border-white sm:h-64 lg:h-auto lg:border-t-0 lg:border-l-2"><GirihWall className="absolute inset-0" /></div>
      </section>
      {ready && profile ? <Dashboard profile={profile} /> : <div className="shell pt-10"><p className="mb-6 text-soft">{h.languages}</p><DemoProfilesBar /></div>}
      <Subjects />
      <Season />
    </>
  );
}

/** Days to the next olympiad: one the student chose if it has a date, otherwise the next on the calendar. */
function Countdown() {
  const { t, lang } = useT();
  const h = t.home;
  const now = useToday();
  const targets = useTargets();
  const all = dated(now);
  const o = all.find((x) => targets.some((y) => y.slug === x.slug)) ?? all[0];
  const next = o && upcomingEditions(o, now)[0];
  const days = next ? Math.max(0, daysBetween(now, next.start)) : 0;
  const shown = useCountUp(days, 1300);
  if (!o || !next) return null;
  return (
    <Link href={`/olympiad/${o.slug}`} className="group flex flex-wrap items-end gap-x-6 gap-y-2">
      {days > 0 && <span className="num font-serif text-[clamp(9rem,21vw,19rem)] leading-[0.72] font-extrabold">{shown}</span>}
      <span className="pb-1">
        <span className="block text-xl text-soft">{days > 0 ? h.daysTo : h.onNow}</span>
        <span className="mt-1 flex items-center gap-3 font-serif text-5xl leading-none font-extrabold">{o.shortName}<ArrowRight aria-hidden className="size-8 transition-transform duration-300 group-hover:translate-x-2" /></span>
        <span className="mt-2 block"><EditionDate olympiad={o} now={now} /></span>
        <span className="block text-soft">{pick(next.place, lang)}</span>
      </span>
    </Link>
  );
}

function Dashboard({ profile }: { profile: Profile }) {
  const { t, lang } = useT();
  const h = t.home;
  const now = useToday();
  const state = useAppState();
  const targets = useTargets();
  const { top, dates } = useMemo(() => {
    const groups = groupMatches(matchAll(profile, now, undefined, lang));
    return { top: [...groups.eligible_now.slice(0, 2), ...groups.feeders].slice(0, 3), dates: buildMilestones(profile, targets, now, addDays(now, 730), lang) };
  }, [profile, targets, now, lang]);
  const nextDates = dates.filter((m) => !state.milestonesDone.includes(m.id)).slice(0, 3);
  const focus = targets[0] ? matchOne(profile, targets[0], now, lang) : top[0];
  const tasks = state.days[now] ?? [];
  const done = tasks.filter((x) => x.done).length;
  const panel = "flex flex-col gap-4 border-b-2 border-line-strong px-[clamp(1rem,4vw,2.5rem)] py-7 lg:border-b-0 lg:not-last:border-r-2 lg:px-8";

  return (
    <div className="grid border-b-2 border-line-strong lg:grid-cols-3">
      <section className={panel}>
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-4xl">{h.todayPlan}</h2>
          {tasks.length > 0 && <Ring value={done} max={tasks.length} size={44} stroke={5} label={t.calendar.doneOf(done, tasks.length)}>{""}</Ring>}
        </div>
        {tasks.length === 0 ? <p className="text-soft">{h.nothingToday}</p> : (
          <ul className="space-y-1">
            {tasks.slice(0, 4).map((x) => <li key={x.id} className={x.done ? "text-soft line-through" : ""}>{x.text}</li>)}
          </ul>
        )}
        <ButtonLink href="/plan" tone="primary" className="mt-auto self-start">{h.openPlan}</ButtonLink>
      </section>
      <section className={panel}>
        <h2 className="text-4xl">{h.dates}</h2>
        {nextDates.length === 0 && focus && <p>{focus.nextStep}</p>}
        <dl className="space-y-3">
          {nextDates.map((m) => (
            <div key={m.id} className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-baseline gap-3">
              <dt className="num font-serif text-2xl leading-none font-extrabold text-course">{formatShort(m.date, lang)}</dt>
              <dd className="leading-snug">{m.title}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={panel}>
        <h2 className="text-4xl">{h.best}</h2>
        <ul className="-mx-2">
          {top.map((m) => (
            <li key={m.olympiad.slug}>
              <Link className="flex items-center gap-3 p-2 hover:bg-wash" href={`/olympiad/${m.olympiad.slug}`}>
                <OlympiadLogo o={m.olympiad} size={44} />
                <span className="min-w-0 flex-1 truncate font-semibold">{m.olympiad.shortName}</span>
                <span className="num font-serif text-3xl leading-none font-extrabold">{m.score}</span>
              </Link>
            </li>
          ))}
        </ul>
        <ButtonLink href="/explore" className="mt-auto self-start">{h.allMatches}</ButtonLink>
      </section>
    </div>
  );
}

/** Every subject has its own star. Each opens the list for that subject. */
function Subjects() {
  const { t, lang } = useT();
  const open = (id: SubjectId) => {
    try {
      sessionStorage.setItem(EXPLORE_KEY, JSON.stringify({ view: "all", f: { q: "", subjects: [id] } }));
    } catch {
      /* the full list opens instead */
    }
  };
  return (
    <section className="shell pt-14">
      <h2>{t.home.pickSubject}</h2>
      <ul className="mt-6 grid grid-cols-2 gap-0.5 bg-line-strong p-0.5 sm:grid-cols-4 xl:grid-cols-7">
        {SUBJECTS.map((s) => (
          <li key={s.id} className="bg-paper">
            <Link href="/explore" onClick={() => open(s.id)} className="group flex h-full flex-col justify-between gap-5 p-3 text-course transition-colors hover:bg-[#1733c4] hover:text-white">
              <Rosette subject={s.id} className="w-full max-w-28 self-center" />
              <span className="flex items-end justify-between gap-2">
                <span className="font-serif text-2xl leading-[0.9] font-extrabold break-words hyphens-auto text-ink group-hover:text-white">{pick(s.short, lang)}</span>
                <span className="num text-sm">{OLYMPIADS.filter((o) => o.subjects.includes(s.id)).length}</span>
              </span>
            </Link>
          </li>
        ))}
        <li aria-hidden className="relative bg-[#1733c4] sm:col-span-3 xl:col-span-1"><GirihWall className="absolute inset-0" cell={64} /></li>
      </ul>
    </section>
  );
}

function Season() {
  const { t } = useT();
  const now = useToday();
  const finals = useMemo(() => dated(now).slice(0, 6), [now]);
  return (
    <section className="shell py-14">
      <h2>{t.home.finals}</h2>
      <p className="mt-3 max-w-[62ch] text-soft">{t.home.finalsBody}</p>
      <div className="mt-6 border-t-2 border-line-strong">{finals.map((o, i) => <OlympiadTile key={o.slug} o={o} index={i} />)}</div>
      <ButtonLink href="/explore" tone="primary" className="mt-8">{t.home.browse(OLYMPIADS.length)}</ButtonLink>
    </section>
  );
}
