"use client";
import { celebrateFrom } from "@/lib/celebrate";
import Link from "next/link";
import { useId, useState } from "react";
import { Check as CheckIcon, ChevronDown, Plus, Users, User, Wifi } from "lucide-react";
import clsx from "clsx";
import { getOlympiad } from "@/data/olympiads";
import { getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { ageBadge } from "@/lib/describe";
import { toast } from "@/lib/toast";
import { actions, useAppState, useToday } from "@/lib/useAppState";
import type { Match, Olympiad } from "@/lib/types";
import { DateBlock } from "./DateBlock";
import { EditionDate } from "./EditionDate";
import { Rosette } from "./Girih";
import { MatchBreakdownCard, ScoreBar } from "./MatchBreakdownCard";
import { OlympiadLogo } from "./OlympiadLogo";
import { SubjectIcon } from "./SubjectIcon";
import { UzBadge } from "./UzBadge";
import { VerificationBadge } from "./VerificationBadge";
import { Button, Tag, useCountUp } from "./ui";

export function TargetButton({ slug, name, compact = false }: { slug: string; name: string; compact?: boolean }) {
  const { t } = useT();
  const on = useAppState().targets.includes(slug);
  const flip = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!on) celebrateFrom(e.currentTarget, 36);
    actions.toggleTarget(slug);
    toast(on ? t.toast.removed(name) : t.toast.added(name));
  };
  return (
    <Button tone={on ? "quiet" : compact ? "ghost" : "outline"} aria-pressed={on} onClick={flip} className={clsx(compact && "size-10 min-h-10 px-0!")} title={on ? t.common.inPlan : t.common.addTarget}>
      {on ? <CheckIcon aria-hidden className="pop size-4" /> : <Plus aria-hidden className="size-4" />}
      <span className={clsx(compact && "sr-only")}>{on ? t.common.inPlan : t.common.addTarget}</span>
      <span className="sr-only">: {name}</span>
    </Button>
  );
}

function ModeIcon({ o }: { o: Olympiad }) {
  if (o.mode === "online") return <Wifi aria-hidden className="size-3.5" />;
  return o.team.kind === "individual" ? <User aria-hidden className="size-3.5" /> : <Users aria-hidden className="size-3.5" />;
}

/** One line on the board: when, what, how to enter. The whole row opens the details. */
export function OlympiadTile({ o, score, index = 0 }: { o: Olympiad; score?: number; index?: number }) {
  const { t, lang } = useT();
  const now = useToday();
  const age = ageBadge(o, lang);
  return (
    <article data-tour="card" className="board-row enter group grid grid-cols-[4.25rem_minmax(0,1fr)_auto] items-start gap-x-4 overflow-hidden border-b border-line px-2 py-4 sm:grid-cols-[6.5rem_auto_minmax(0,1fr)_auto] sm:gap-x-5" style={{ animationDelay: `${Math.min(index, 10) * 40}ms`, viewTransitionName: `tile-${o.slug}` }}>
      <Rosette subject={o.primarySubject} className="board-star pointer-events-none absolute top-1/2 right-10 z-[-1] hidden size-72 [--spark:transparent] md:block" />
      <DateBlock o={o} now={now} />
      <OlympiadLogo o={o} size={60} className="max-sm:hidden" />
      <div className="min-w-0">
        <h3 className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <Link href={`/olympiad/${o.slug}`} className="text-[2rem] leading-[0.9] after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-course">{o.shortName}</Link>
          <span className="font-sans text-base leading-snug font-normal text-soft">{pick(o.name, lang)}</span>
        </h3>
        <p className="mt-1.5 line-clamp-2 max-w-[68ch] leading-snug">{pick(o.summary, lang)}</p>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-soft">
          <UzBadge o={o} />
          {age && <span>{age}</span>}
          <span className="inline-flex items-center gap-1"><ModeIcon o={o} />{t.modes[o.mode]}</span>
          <span className="inline-flex gap-1.5">{o.subjects.slice(0, 3).map((s) => <span key={s}><SubjectIcon id={s} className="size-4" /><span className="sr-only">{pick(getSubject(s).name, lang)}</span></span>)}</span>
          {o.website && <a href={o.website} target="_blank" rel="noreferrer noopener" className="link relative z-10">{new URL(o.website).hostname.replace(/^www\./, "")}</a>}
          <span className="sr-only"><EditionDate olympiad={o} now={now} /></span>
        </p>
      </div>
      <div className="relative z-10 flex flex-col items-center gap-1">
        {score !== undefined && <span className="num font-serif text-3xl leading-none font-extrabold" title={t.cards.scoreLabel(score)}><span aria-hidden>{score}</span><span className="sr-only">{t.cards.scoreLabel(score)}</span></span>}
        <TargetButton slug={o.slug} name={o.shortName} compact />
      </div>
    </article>
  );
}

/** One olympiad with the student's match: score, reasons, next step. */
export function MatchCard({ match, showPartners = false, index = 0 }: { match: Match; showPartners?: boolean; index?: number }) {
  const { t, lang } = useT();
  const o = match.olympiad;
  const [open, setOpen] = useState(false);
  const panel = useId();
  const blocker = match.flags.find((f) => f.kind === "stop" || f.kind === "later");
  const partners = showPartners ? o.counterparts.map(getOlympiad).filter((c): c is Olympiad => c !== undefined).slice(0, 4) : [];
  const shown = useCountUp(match.score);

  return (
    <article className="enter grid gap-x-5 gap-y-3 border-t border-line py-5 sm:grid-cols-[auto_minmax(0,1fr)]" style={{ animationDelay: `${Math.min(index, 10) * 45}ms`, viewTransitionName: `match-${o.slug}` }}>
      <div className="flex items-center gap-3 sm:flex-col sm:items-stretch">
        <OlympiadLogo o={o} size={60} />
        <div className="flex flex-1 items-center gap-3 sm:block">
          <p className="font-serif text-5xl leading-none font-extrabold num sm:mt-2 sm:text-center">
            {shown}
            <span className="sr-only"> {t.cards.outOf100}</span>
          </p>
          <ScoreBar match={match} className="flex-1 sm:mt-2 sm:w-[60px]" />
        </div>
      </div>
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-[2rem]">
            <Link href={`/olympiad/${o.slug}`} className="hover:text-course hover:underline hover:decoration-1 hover:underline-offset-4">{o.shortName}</Link>
            <span className="ml-3 font-sans text-base font-normal text-soft">{pick(o.name, lang)}</span>
          </h3>
          <VerificationBadge verification={o.verification} />
        </div>
        <p className="mt-1.5 max-w-[70ch] text-soft">{pick(o.summary, lang)}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <UzBadge o={o} />
          {blocker && <Tag tone={blocker.kind === "stop" ? "stop" : "ochre"}>{blocker.title}</Tag>}
          <Tag>{t.categories[o.category].label}</Tag>
          <Tag>{t.formats[o.entryFormat].short}</Tag>
        </div>
        <p className="mt-3 max-w-[70ch]">
          <span className="font-medium">{t.cards.nextStep}: </span>
          {match.nextStep}
        </p>
        {partners.length > 0 && (
          <p className="mt-2 max-w-[70ch] text-soft">
            {t.cards.pairs}:{" "}
            {partners.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && ", "}
                <Link href={`/olympiad/${p.slug}`} className="link">{p.shortName}</Link>
              </span>
            ))}
          </p>
        )}
        <div className="mt-2 -ml-4 flex flex-wrap gap-1">
          <Button tone="quiet" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(!open)}>
            <ChevronDown aria-hidden className={clsx("size-4 transition-transform duration-300", open && "rotate-180")} />
            {open ? t.cards.hideReasons : t.cards.whyScore}
          </Button>
          <TargetButton slug={o.slug} name={o.shortName} />
        </div>
        {open && (
          <div id={panel} className="unfold mt-3 max-w-3xl rounded-xl bg-wash p-5">
            <MatchBreakdownCard match={match} wide />
          </div>
        )}
      </div>
    </article>
  );
}
