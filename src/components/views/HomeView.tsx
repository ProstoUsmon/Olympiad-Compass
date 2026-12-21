"use client";
import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { OLYMPIADS, getOlympiad } from "@/data/olympiads";
import { DEMO_PROFILES } from "@/data/demoProfiles";
import { SUBJECTS, getSubject } from "@/data/subjects";
import { weeklyProblems } from "@/data/problems";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { formatShort, hours } from "@/i18n/format";
import { nextFinal, upcomingEditions } from "@/lib/calendar";
import { groupMatches, matchAll, matchOne } from "@/lib/matchingEngine";
import { generatePlan, phaseOn } from "@/lib/planGenerator";
import { progressOn } from "@/lib/tracker";
import { useAppState, useReady, useTargets, useToday } from "@/lib/useAppState";
import type { Profile } from "@/lib/types";
import { CompassDial } from "../CompassDial";
import { DemoProfilesBar } from "../DemoProfilesBar";
import { EditionDate } from "../EditionDate";
import { MatchBreakdownCard } from "../MatchBreakdownCard";
import { OlympiadLogo } from "../OlympiadLogo";
import { SubjectIcon } from "../SubjectIcon";
import { VerificationBadge } from "../VerificationBadge";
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
      <Weekly />
      <Season />
      {!(ready && profile) && <HowItDecides />}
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
  const { top, plan, progress } = useMemo(() => {
    const start = state.planStart ?? now;
    const plan = generatePlan(profile, targets, start, lang);
    const groups = groupMatches(matchAll(profile, now, undefined, lang));
    return { plan, top: [...groups.eligible_now.slice(0, 2), ...groups.feeders].slice(0, 3), progress: progressOn(state.logs, profile, plan.weeklyMinutes, start, now) };
  }, [profile, targets, state.planStart, state.logs, now, lang]);
  const nextDates = plan.milestones.filter((m) => m.date >= now && !state.milestonesDone.includes(m.id)).slice(0, 2);
  const focus = targets[0] ? matchOne(profile, targets[0], now, lang) : top[0];
  const weekShare = plan.weeklyMinutes > 0 ? Math.round((progress.weekMinutes / plan.weeklyMinutes) * 100) : 0;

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
        <Row label={h.thisWeek}>
          <span className="flex items-center gap-3"><Ring value={weekShare} size={34} stroke={3.5} label={`${weekShare}%`}>{""}</Ring>{h.logged(hours(progress.weekMinutes, lang), hours(plan.weeklyMinutes, lang))}</span>
        </Row>
        <Row label={h.phase}>{t.planText.phases[phaseOn(plan, now).id].title}</Row>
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

function Weekly() {
  const { t, lang } = useT();
  const now = useToday();
  const p = weeklyProblems(now, 1)[0]!;
  return (
    <section className="reveal mb-14 grid gap-6 rounded-2xl border border-line bg-wash p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center" style={{ ["--hue" as string]: getSubject(p.subject).hue }}>
      <div className="flex gap-4">
        <span className="logo-emblem logo-icon grid size-12 shrink-0 place-items-center rounded-xl"><SubjectIcon id={p.subject} className="size-6" /></span>
        <div>
          <p className="text-sm font-medium text-course">{t.home.weekly}</p>
          <h2 className="mt-0.5 font-sans text-xl font-semibold">{pick(p.title, lang)}</h2>
          <p className="mt-1 max-w-[62ch] text-soft">{pick(p.body, lang)}</p>
        </div>
      </div>
      <ButtonLink href="/community" tone="outline">{t.home.openCommunity}</ButtonLink>
    </section>
  );
}

function Season() {
  const { t, lang } = useT();
  const now = useToday();
  const finals = useMemo(
    () => OLYMPIADS.filter((o) => o.category === "global_flagship").map((o) => ({ o, at: nextFinal(o, now).start, place: upcomingEditions(o, now)[0]?.place })).sort((a, b) => a.at.localeCompare(b.at)),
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
    </section>
  );
}

function HowItDecides() {
  const { t, lang } = useT();
  const now = useToday();
  const sample = DEMO_PROFILES[0]!;
  const olympiad = getOlympiad("ijso")!;
  const match = useMemo(() => matchOne(sample.profile, olympiad, now, lang), [sample, olympiad, now, lang]);
  return (
    <section className="reveal border-t border-line py-14">
      <div className="grid gap-x-12 gap-y-4 md:grid-cols-2">
        <div>
          <h2>{t.home.decides}</h2>
          <p className="mt-3 max-w-[52ch] text-soft">{t.home.decidesBody}</p>
        </div>
        <div className="md:pt-11">
          <p className="max-w-[52ch] text-soft">{t.home.realResult(pick(olympiad.name, lang))}</p>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <VerificationBadge verification={olympiad.verification} showDate />
            <Link href="/audit" className="link">{t.home.howChecked}</Link>
          </p>
        </div>
      </div>
      <div className="mt-8 rounded-xl bg-wash p-6"><MatchBreakdownCard match={match} wide /></div>
    </section>
  );
}
