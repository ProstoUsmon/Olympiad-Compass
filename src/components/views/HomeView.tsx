"use client";
import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { OLYMPIADS } from "@/data/olympiads";
import { SUBJECTS, getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { formatShort } from "@/i18n/format";
import { nextFinal, upcomingEditions } from "@/lib/calendar";
import { groupMatches, matchAll, matchOne } from "@/lib/matchingEngine";
import { addDays } from "@/lib/dates";
import { buildMilestones } from "@/lib/planGenerator";
import { useAppState, useReady, useTargets, useToday } from "@/lib/useAppState";
import type { Profile } from "@/lib/types";
import { CompassDial } from "../CompassDial";
import { DemoProfilesBar } from "../DemoProfilesBar";
import { EditionDate } from "../EditionDate";
import { OlympiadLogo } from "../OlympiadLogo";
import { Avatar, ButtonLink, Ring } from "../ui";

export function HomeView() {
  const { profile } = useAppState();
  const ready = useReady();
  return (
    <div className="shell">
      <div className="relative isolate grid items-center gap-x-10 gap-y-10 pt-8 pb-16 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:pt-12">
        <div className="aurora -z-10" aria-hidden><i /><i /><i /></div>
        {ready && profile ? <Dashboard profile={profile} /> : <Intro />}
        <CompassDial key={profile?.primarySubject ?? "start"} initial={profile?.primarySubject ?? "mathematics"} />
      </div>
      <Season />
    </div>
  );
}

function Intro() {
  const { t } = useT();
  const h = t.home;
  return (
    <div className="enter">
      <h1>{h.title}</h1>
      <p className="mt-5 max-w-[48ch] text-lg text-soft">{h.intro(OLYMPIADS.length, SUBJECTS.length)}</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <ButtonLink href="/onboarding" tone="primary">{h.start}</ButtonLink>
        <ButtonLink href="/explore">{h.browse(OLYMPIADS.length)}</ButtonLink>
      </div>
      <p className="mt-4 text-sm text-soft">{h.languages}</p>
      <div className="mt-10"><DemoProfilesBar /></div>
    </div>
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
  const nextDates = dates.filter((m) => !state.milestonesDone.includes(m.id)).slice(0, 2);
  const focus = targets[0] ? matchOne(profile, targets[0], now, lang) : top[0];
  const tasks = state.days[now] ?? [];
  const done = tasks.filter((x) => x.done).length;

  return (
    <div className="enter">
      <div className="flex items-center gap-4">
        <Avatar name={profile.name} photo={state.about.photo} color={state.about.color} size={56} />
        <h1 className="text-[clamp(1.75rem,1.3rem+1.8vw,2.5rem)]">{h.hello(profile.name)}</h1>
      </div>
      {focus && (
        <Link href={`/olympiad/${focus.olympiad.slug}`} className="group mt-6 flex items-start gap-4 rounded-xl bg-course-soft p-5 transition-colors hover:bg-course-soft/70">
          <OlympiadLogo o={focus.olympiad} size={52} />
          <span>
            <span className="flex items-center gap-1.5 font-semibold text-course">{focus.olympiad.shortName}<ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" /></span>
            <span className="mt-1 block text-lg">{focus.nextStep}</span>
          </span>
        </Link>
      )}
      <dl className="mt-6 divide-y divide-line border-y border-line">
        <Row label={h.todayPlan}>
          {tasks.length === 0 ? h.nothingToday : <span className="flex items-center gap-3"><Ring value={done} max={tasks.length} size={34} stroke={3.5} label={t.calendar.doneOf(done, tasks.length)}>{""}</Ring>{t.calendar.doneOf(done, tasks.length)}</span>}
        </Row>
        {nextDates.map((m) => <Row key={m.id} label={formatShort(m.date, lang)}>{m.title}</Row>)}
        {top.length > 0 && (
          <Row label={h.best}>
            <span className="flex flex-wrap gap-2">
              {top.map((m) => (
                <Link key={m.olympiad.slug} className="inline-flex items-center gap-2 rounded-full border border-line py-1 pr-3 pl-1 hover:border-course" href={`/olympiad/${m.olympiad.slug}`}>
                  <OlympiadLogo o={m.olympiad} size={26} />{m.olympiad.shortName} <span className="num text-soft">{m.score}</span>
                </Link>
              ))}
            </span>
          </Row>
        )}
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href="/plan" tone="primary">{h.openPlan}</ButtonLink>
        <ButtonLink href="/explore">{h.allMatches}</ButtonLink>
      </div>
    </div>
  );
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-4 py-2.5">
    <dt className="text-soft">{label}</dt>
    <dd>{children}</dd>
  </div>
);

function Season() {
  const { t, lang } = useT();
  const now = useToday();
  const finals = useMemo(
    () => OLYMPIADS.filter((o) => upcomingEditions(o, now).length > 0).map((o) => ({ o, at: nextFinal(o, now).start, place: upcomingEditions(o, now)[0]?.place })).sort((a, b) => a.at.localeCompare(b.at)).slice(0, 10),
    [now],
  );
  return (
    <section className="reveal border-t border-line py-14">
      <h2>{t.home.finals}</h2>
      <p className="mt-3 max-w-[62ch] text-soft">{t.home.finalsBody}</p>
      <ul className="mt-6 grid gap-x-10 md:grid-cols-2">
        {finals.map(({ o, place }, i) => (
          <li key={o.slug} className="enter grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-4 border-t border-line py-3" style={{ animationDelay: `${i * 40}ms` }}>
            <OlympiadLogo o={o} size={44} />
            <div>
              <p><Link href={`/olympiad/${o.slug}`} className="link font-semibold">{o.shortName}</Link> <span className="text-soft">· <EditionDate olympiad={o} now={now} /></span></p>
              <p className="text-[0.9375rem] text-soft">{pick(getSubject(o.primarySubject).name, lang)}{place && `, ${pick(place, lang)}`}</p>
            </div>
          </li>
        ))}
      </ul>
      <ButtonLink href="/explore" className="mt-6">{t.home.browse(OLYMPIADS.length)}</ButtonLink>
    </section>
  );
}
