"use client";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, CalendarPlus, FileText, Search } from "lucide-react";
import clsx from "clsx";
import { getOlympiad } from "@/data/olympiads";
import { NATIONAL_ROUTES } from "@/data/countries";
import { getResource } from "@/data/resources";
import { getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { formatDate, formatRange } from "@/i18n/format";
import { pastEditions, upcomingEditions } from "@/lib/calendar";
import { saveFile } from "@/lib/browser";
import { addDays } from "@/lib/dates";
import { accessText, ageBadge, openQuestion, partName, registersText, roundLength, roundName, ruleText, teamText } from "@/lib/describe";
import { buildIcs } from "@/lib/icsExport";
import { matchOne } from "@/lib/matchingEngine";
import { soloChecklist } from "@/lib/playbooks";
import { buildMilestones } from "@/lib/planGenerator";
import { toast } from "@/lib/toast";
import { useAppState, useReady, useToday } from "@/lib/useAppState";
import type { Olympiad, Resource } from "@/lib/types";
import { CalendarStrip } from "../CalendarStrip";
import { EditionDate } from "../EditionDate";
import { FunnelStepper } from "../FunnelStepper";
import { MatchBreakdownCard } from "../MatchBreakdownCard";
import { TargetButton } from "../OlympiadCard";
import { OlympiadLogo } from "../OlympiadLogo";
import { SubjectIcon } from "../SubjectIcon";
import { UzBadge } from "../UzBadge";
import { VerificationBadge } from "../VerificationBadge";
import { Button, ButtonLink, Notice, Out, Ring, Tabs, Tag } from "../ui";

type Tab = "overview" | "exam" | "prepare";
const BAR = ["bg-course", "bg-water", "bg-land", "bg-contour"];

const Steps = ({ items }: { items: string[] }) => (
  <ul className="space-y-2.5">
    {items.map((s, i) => (
      <li key={i} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-2">
        <span aria-hidden className="mt-[0.45rem] size-3 rounded-full border-2 border-course" />
        {s}
      </li>
    ))}
  </ul>
);

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-[0.9375rem] text-soft">{label}</dt>
    <dd className="mt-0.5 max-w-[65ch]">{children}</dd>
  </div>
);

export function OlympiadView({ slug }: { slug: string }) {
  const o = getOlympiad(slug)!;
  const { t, lang } = useT();
  const ready = useReady();
  const state = useAppState();
  const profile = ready ? state.profile : null;
  const now = useToday();
  const [tab, setTab] = useState<Tab>("overview");
  const match = useMemo(() => (profile ? matchOne(profile, o, now, lang) : null), [profile, o, now, lang]);
  const v = o.verification;
  const d = t.olympiad;
  const hue = getSubject(o.primarySubject).hue;

  const saveDates = async () => {
    const result = await saveFile(`${o.slug}.ics`, buildIcs(buildMilestones(profile, [o], now, addDays(now, 548), lang), new Date(), lang), "text/calendar");
    toast(result.ok ? d.savedDates : t.toast.failed, result.ok ? "ok" : "stop");
  };

  return (
    <div>
      <div className="read-progress" aria-hidden />
      {/* The hero carries the subject's colour as a faint contour map. */}
      <div className="relative overflow-hidden border-b border-line" style={{ ["--hue" as string]: hue }}>
        <svg aria-hidden viewBox="0 0 1200 360" preserveAspectRatio="xMidYMid slice" className="logo-emblem absolute inset-0 size-full opacity-70">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} className="logo-line contour-draw" fill="none" strokeWidth="1.3" style={{ animationDelay: `${i * 120}ms` }}
              d={`M-20 ${250 - i * 34}C220 ${180 - i * 30} 380 ${330 - i * 26} 620 ${250 - i * 34}S980 ${150 - i * 30} 1220 ${220 - i * 30}`} />
          ))}
        </svg>
        <div className="shell relative pt-6 pb-8 sm:pt-8">
          <Link href="/explore" className="inline-flex min-h-10 items-center gap-1.5 text-soft hover:text-ink"><ArrowLeft aria-hidden className="size-4" />{d.back}</Link>
          <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-start">
            <OlympiadLogo o={o} size={112} className="enter shadow-[0_12px_30px_-18px_rgb(0_0_0/0.5)]" />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2">
                <span className="font-sans text-lg font-bold tracking-tight">{o.shortName}</span>
                <Tag tone={o.category === "global_flagship" ? "course" : "land"}>{t.categories[o.category].label}</Tag>
                <UzBadge o={o} />
                {o.subjects.map((s) => <Tag key={s}><SubjectIcon id={s} className="size-3.5" />{pick(getSubject(s).short, lang)}</Tag>)}
              </p>
              <h1 className="mt-2">{pick(o.name, lang)}</h1>
              <p className="mt-3 max-w-[62ch] text-lg text-soft">{pick(o.summary, lang)}</p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {o.website ? (
                  <a href={o.website} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-course px-5 font-semibold text-course-ink shadow-[0_12px_24px_-14px_var(--course)] transition hover:brightness-110">
                    {d.visit}
                    <ArrowUpRight aria-hidden className="size-4.5" />
                    <span className="sr-only"> ({new URL(o.website).hostname})</span>
                  </a>
                ) : (
                  <Tag tone="ochre">{t.common.noOfficialSite}</Tag>
                )}
                <TargetButton slug={o.slug} name={o.shortName} />
                <Button tone="ghost" onClick={() => void saveDates()}><CalendarPlus aria-hidden className="size-4" />{d.saveDates}</Button>
                <Button onClick={() => setTab("prepare")}><FileText aria-hidden className="size-4" />{d.past}</Button>
              </div>
              {o.website && <p className="mt-2 text-sm text-soft">{new URL(o.website).hostname.replace(/^www\./, "")} · <VerificationBadge verification={v} showDate /></p>}
            </div>
          </div>

          <dl className="mt-8 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
            <KeyFact label={d.facts.next}><EditionDate olympiad={o} now={now} withPlace /></KeyFact>
            <KeyFact label={d.facts.who}>{ageBadge(o, lang) ?? t.engine.rule.noLimit}</KeyFact>
            <KeyFact label={d.facts.team}>{teamText(o, lang).split(". ")[0]}</KeyFact>
            <KeyFact label={d.facts.format}>{t.modes[o.mode]}</KeyFact>
            <KeyFact label={d.facts.registers}>{t.formats[o.entryFormat].short}</KeyFact>
          </dl>
        </div>
      </div>

      <div className="shell">
        {v.status !== "verified" && (
          <div className="mt-8 max-w-3xl">
            <Notice tone="ochre" title={t.status[v.status].label}>
              <p>{t.status[v.status].hint} {d.stillOpen(v.openQuestions.map((q) => openQuestion(q, lang)).join("; "))}</p>
            </Notice>
          </div>
        )}

        <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            <Tabs<Tab> label={d.sections} value={tab} onChange={setTab} tabs={(["overview", "exam", "prepare"] as const).map((id) => ({ id, label: d.tabs[id] }))} />
            <div key={tab} role="tabpanel" className="enter pt-8">
              {tab === "overview" && <><Overview o={o} /><div className="mt-12"><h2 className="mb-5">{d.when}</h2><Calendar o={o} now={now} /></div><details className="mt-12 border-y border-line py-3"><summary className="min-h-9 cursor-pointer font-medium">{d.factsFrom}</summary><div className="pt-4"><Sources o={o} /></div></details></>}
              {tab === "exam" && <Exam o={o} />}
              {tab === "prepare" && <Prepare o={o} />}
            </div>
          </div>

          <aside className="lg:pt-14">
            <div className="rounded-xl border border-line bg-wash p-5 lg:sticky lg:top-6">
              {match ? (
                <>
                  <div className="mb-4 flex items-center gap-4">
                    <Ring value={match.score} size={64} stroke={6} label={t.cards.scoreLabel(match.score)}>{match.score}</Ring>
                    <p className="text-[0.9375rem]"><span className="font-semibold text-course">{d.nextStep}. </span>{match.nextStep}</p>
                  </div>
                  <MatchBreakdownCard match={match} />
                </>
              ) : (
                <>
                  <p className="font-medium">{d.canEnter}</p>
                  <p className="mt-1 mb-4 text-soft">{d.canEnterBody}</p>
                  <ButtonLink href="/onboarding" tone="primary">{d.setUp}</ButtonLink>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function KeyFact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="bg-paper/90 px-4 py-3 backdrop-blur">
      <dt className="text-sm text-soft">{label}</dt>
      <dd className="mt-0.5 font-medium leading-snug">{children}</dd>
    </div>
  );
}

function Overview({ o }: { o: Olympiad }) {
  const { t, lang } = useT();
  const d = t.olympiad;
  const ready = useReady();
  const { profile: stored } = useAppState();
  const profile = ready ? stored : null;
  const solo = soloChecklist(o, profile, lang);
  const route = profile && o.registersWith === "national_body" ? NATIONAL_ROUTES[profile.country] : undefined;
  return (
    <div className="space-y-12">
      <section className="reveal">
        <h2 className="mb-5">{d.whoHow}</h2>
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <Fact label={d.age}>{ruleText(o, lang)}</Fact>
          <Fact label={d.wayIn}>{t.formats[o.entryFormat].label}</Fact>
          <Fact label={d.whoRegisters}>{registersText(o, lang)}</Fact>
          <Fact label={d.teamQuota}>{teamText(o, lang)}</Fact>
          <Fact label={d.where}>{accessText(o, lang)}{o.access.note && `. ${pick(o.access.note, lang)}`}</Fact>
          {o.eligibility.notes.length > 0 && <Fact label={d.alsoNote}>{o.eligibility.notes.map((n) => pick(n, lang)).join(" ")}</Fact>}
        </dl>
      </section>
      <section className="reveal">
        <h2 className="mb-5">{d.route}</h2>
        <FunnelStepper olympiad={o} />
      </section>
      <section className="reveal grid gap-10 md:grid-cols-2">
        <div>
          <h3 className="mb-3">{d.firstSteps}</h3>
          <Steps items={o.steps.map((s) => pick(s, lang))} />
        </div>
        <div>
          <h3 className="mb-3">{solo.title}</h3>
          <Steps items={solo.items} />
        </div>
      </section>
      {route && (
        <section className="rounded-xl bg-wash p-5">
          <h3>{pick(route.title, lang)}</h3>
          <p className="mt-2 text-soft">{pick(route.summary, lang)}</p>
          <dl className="mt-4 divide-y divide-line">
            {route.stages.map((s, i) => (
              <div key={i} className="grid gap-x-4 py-2.5 sm:grid-cols-[11rem_minmax(0,1fr)]">
                <dt className="font-medium">{pick(s.stage, lang)}<span className="block text-sm font-normal text-soft">{pick(s.when, lang)}</span></dt>
                <dd className="text-[0.9375rem]">{pick(s.detail, lang)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3">{pick(route.youngerNote, lang)}</p>
          <p className="mt-3 text-sm text-soft">{d.routeChecked(formatDate(route.checkedOn, lang))}: {route.sources.map((s, i) => <span key={s.url}>{i > 0 && "; "}<Out href={s.url}>{s.label}</Out></span>)}</p>
        </section>
      )}
      <section className="reveal">
        <h2 className="mb-5">{d.outcomes}</h2>
        <dl className="grid gap-5 md:grid-cols-3">
          <Fact label={d.awards}>{pick(o.outcomes.awards, lang)}</Fact>
          <Fact label={d.university}>{pick(o.outcomes.value, lang)}</Fact>
          <Fact label={d.people}>{pick(o.outcomes.people, lang)}</Fact>
        </dl>
      </section>
    </div>
  );
}

function Calendar({ o, now }: { o: Olympiad; now: string }) {
  const { t, lang } = useT();
  const d = t.olympiad;
  const upcoming = upcomingEditions(o, now);
  const last = pastEditions(o, now)[0];
  return (
    <section className="reveal">
      {upcoming.length > 0 && (
        <>
          <h3 className="mb-4">{d.upcoming}</h3>
          <ul className="mb-8 space-y-3">
            {upcoming.map((e) => (
              <li key={e.start} className="rounded-xl bg-wash px-4 py-3">
                <p className="font-semibold"><span className="num">{formatRange(e.start, e.end, lang)}</span> · {pick(e.place, lang)}</p>
                <p className="text-sm text-soft">{e.confidence === "official" ? d.officialDate : d.reportedDate}: <Out href={e.sourceUrl}>{d.source}</Out>, {d.checked(formatDate(e.checkedOn, lang))}.</p>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mb-4 text-soft">
        {d.usualYear} {upcoming.length === 0 && d.noDate} {last && d.lastRecorded(formatRange(last.start, last.end, lang), pick(last.place, lang))}
      </p>
      <CalendarStrip windows={o.calendar.windows} now={now} />
    </section>
  );
}

function Exam({ o }: { o: Olympiad }) {
  const { t, lang } = useT();
  const d = t.olympiad;
  return (
    <section className="reveal">
      <div className="flex h-10 gap-0.5 overflow-hidden rounded-lg" aria-hidden>
        {o.exam.weighting.map((w, i) => <span key={w.part} style={{ width: `${w.percent}%`, animationDelay: `${i * 120}ms` }} className={clsx("grow-x", BAR[i % 4])} />)}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
        {o.exam.weighting.map((w, i) => (
          <li key={w.part} className="flex items-center gap-2">
            <span aria-hidden className={clsx("size-3 rounded-sm", BAR[i % 4])} />
            {partName(w.part, lang)} <span className="num text-soft">{w.percent}%</span>
          </li>
        ))}
      </ul>
      {o.exam.estimate && <p className="mt-1 text-sm text-soft">{d.estimate}</p>}
      <dl className="mt-8 divide-y divide-line border-y border-line">
        {o.exam.rounds.map((r, i) => (
          <div key={i} className="grid gap-x-4 py-3 sm:grid-cols-[13rem_minmax(0,1fr)]">
            <dt className="font-medium">{roundName(r, lang)}<span className="block text-sm font-normal text-soft">{roundLength(r, lang)}</span></dt>
            <dd>{pick(r.detail, lang)}</dd>
          </div>
        ))}
        <div className="grid gap-x-4 py-3 sm:grid-cols-[13rem_minmax(0,1fr)]">
          <dt className="font-medium">{d.tools}</dt>
          <dd>{pick(o.exam.tools, lang)}</dd>
        </div>
      </dl>
    </section>
  );
}

function ResourceList({ items }: { items: Resource[] }) {
  const { t, lang } = useT();
  const d = t.olympiad;
  if (items.length === 0) return null;
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((r) => (
        <li key={r.id} className="grid gap-x-4 py-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
          <span className="text-sm text-soft sm:pt-0.5">{d.kind[r.kind]}</span>
          <span>
            {r.url ? <Out href={r.url}>{r.title}</Out> : <span className="font-medium">{r.title}</span>}
            <span className="block text-soft">{pick(r.note, lang)}{!r.url && ` ${d.findBook}`}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Prepare({ o }: { o: Olympiad }) {
  const { t, lang } = useT();
  const d = t.olympiad;
  const all = o.prep.resources.map(getResource).filter((r) => r !== undefined);
  const past = all.filter((r) => r.kind === "archive" || r.kind === "judge");
  const books = all.filter((r) => !past.includes(r));
  const search = `https://www.google.com/search?q=${encodeURIComponent(`${o.name.en} past papers problems with solutions pdf`)}`;
  const partners = o.counterparts.map(getOlympiad).filter((c): c is Olympiad => c !== undefined);
  return (
    <section className="reveal">
      <h2>{d.past}</h2>
      <p className="mt-2 mb-4 max-w-[62ch] text-soft">{d.pastBody}</p>
      <ResourceList items={past} />
      <a href={search} target="_blank" rel="noreferrer noopener" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong px-4 font-medium hover:border-ink hover:bg-wash"><Search aria-hidden className="size-4" />{d.searchPast}</a>
      <h2 className="mt-12 mb-2">{d.materials}</h2>
      <p className="mb-5 text-soft">{d.prepHours(t.common.hoursRange(o.prep.hours[0], o.prep.hours[1]), t.intensity[o.prep.intensity])}</p>
      <ResourceList items={books} />
      {partners.length > 0 && (
        <>
          <h3 className="mt-10 mb-4">{d.pair}</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {partners.map((p) => (
              <li key={p.slug}>
                <Link href={`/olympiad/${p.slug}`} className="flex items-center gap-3 rounded-xl border border-line p-3 transition-colors hover:border-line-strong">
                  <OlympiadLogo o={p} size={40} />
                  <span className="min-w-0">
                    <span className="block font-semibold">{p.shortName}</span>
                    <span className="block truncate text-sm text-soft">{t.categories[p.category].label}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Sources({ o }: { o: Olympiad }) {
  const { t, lang } = useT();
  const d = t.olympiad;
  const v = o.verification;
  return (
    <section className="reveal">
      <p className="mb-4"><VerificationBadge verification={v} showDate /></p>
      <p className="max-w-[68ch]" lang="en">{v.sourceNotes}</p>
      <p className="mt-2 max-w-[68ch] text-soft">{d.urlNote[v.urlStatus]} {lang !== "en" && t.app.evidenceEnglish}</p>
      {v.checkedClaims.length > 0 && (
        <ul className="mt-5 divide-y divide-line border-y border-line">
          {v.checkedClaims.map((c, i) => (
            <li key={i} className="py-3">
              <span lang="en">{c.claim}</span>
              <span className="block text-sm text-soft">
                {d.claimType[c.sourceType]}, {d.checked(formatDate(c.checkedOn, lang))}: <Out href={c.sourceUrl}>{new URL(c.sourceUrl).hostname.replace(/^www\./, "")}</Out>
              </span>
            </li>
          ))}
        </ul>
      )}
      {v.openQuestions.length > 0 && (
        <>
          <h3 className="mt-7 mb-3">{d.toConfirm}</h3>
          <Steps items={v.openQuestions.map((q) => openQuestion(q, lang))} />
        </>
      )}
      <p className="mt-6 text-sm text-soft">{d.logoNote}</p>
      <div className="mt-6"><Notice tone="land" title={d.beforeAct}>{t.app.disclaimer}</Notice></div>
    </section>
  );
}
