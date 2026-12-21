"use client";
import { celebrateFrom } from "@/lib/celebrate";
import { useTilt } from "@/lib/useTilt";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { Check as CheckIcon, ChevronDown, GitCompareArrows, Plus, Users, User, Wifi } from "lucide-react";
import clsx from "clsx";
import { getOlympiad } from "@/data/olympiads";
import { getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { ageBadge } from "@/lib/describe";
import { toast } from "@/lib/toast";
import { actions, useAppState, useToday } from "@/lib/useAppState";
import type { Match, Olympiad } from "@/lib/types";
import { EditionDate } from "./EditionDate";
import { MatchBreakdownCard, ScoreBar } from "./MatchBreakdownCard";
import { OlympiadLogo } from "./OlympiadLogo";
import { SubjectIcon } from "./SubjectIcon";
import { VerificationBadge } from "./VerificationBadge";
import { Button, Ring, Tag, useCountUp } from "./ui";

export function TargetButton({ slug, name, compact = false }: { slug: string; name: string; compact?: boolean }) {
  const { t } = useT();
  const on = useAppState().targets.includes(slug);
  const flip = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!on) celebrateFrom(e.currentTarget, 36);
    actions.toggleTarget(slug);
    toast(on ? t.toast.removed(name) : t.toast.added(name));
  };
  return (
    <Button tone={on ? "quiet" : compact ? "ghost" : "outline"} aria-pressed={on} onClick={flip} className={clsx(compact && "size-10 min-h-10 px-0")} title={on ? t.common.inPlan : t.common.addTarget}>
      {on ? <CheckIcon aria-hidden className="pop size-4" /> : <Plus aria-hidden className="size-4" />}
      <span className={clsx(compact && "sr-only")}>{on ? t.common.inPlan : t.common.addTarget}</span>
      <span className="sr-only">: {name}</span>
    </Button>
  );
}

export function CompareButton({ slug, name, compact = false }: { slug: string; name: string; compact?: boolean }) {
  const { t } = useT();
  const { compare } = useAppState();
  const on = compare.includes(slug);
  const flip = () => {
    if (!on && compare.length >= 3) toast(t.common.compareFull, "stop");
    else if (!on) toast(t.toast.compareAdded(name));
    actions.toggleCompare(slug);
  };
  return (
    <Button tone={on ? "quiet" : "ghost"} aria-pressed={on} onClick={flip} className={clsx(compact && "size-10 min-h-10 px-0")} title={on ? t.common.inCompare : t.common.addCompare}>
      {on ? <CheckIcon aria-hidden className="pop size-4" /> : <GitCompareArrows aria-hidden className="size-4" />}
      <span className={clsx(compact && "sr-only")}>{on ? t.common.inCompare : t.common.addCompare}</span>
      <span className="sr-only">: {name}</span>
    </Button>
  );
}

function ModeIcon({ o }: { o: Olympiad }) {
  if (o.mode === "online") return <Wifi aria-hidden className="size-3.5" />;
  return o.team.kind === "individual" ? <User aria-hidden className="size-3.5" /> : <Users aria-hidden className="size-3.5" />;
}

/** A grid card for browsing every olympiad. The whole card opens the details. */
export function OlympiadTile({ o, score, index = 0 }: { o: Olympiad; score?: number; index?: number }) {
  const card = useRef<HTMLElement>(null);
  useTilt(card);
  const { t, lang } = useT();
  const now = useToday();
  const age = ageBadge(o, lang);
  const title = `${pick(o.name, lang)}`;
  return (
    <article ref={card} className="tile tilt enter group relative flex flex-col rounded-xl border border-line bg-paper p-4 hover:border-line-strong" style={{ animationDelay: `${Math.min(index, 12) * 35}ms`, viewTransitionName: `tile-${o.slug}` }}>
      <div className="flex items-start gap-3">
        <OlympiadLogo o={o} size={52} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-sans text-lg leading-tight font-semibold">
              <Link href={`/olympiad/${o.slug}`} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none">
                {o.shortName}
              </Link>
            </h3>
            {score !== undefined ? <Ring value={score} size={38} stroke={3.5} label={t.cards.scoreLabel(score)}>{score}</Ring> : <VerificationBadge verification={o.verification} compact />}
          </div>
          <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-soft">{title}</p>
        </div>
      </div>
      <p className="mt-3 line-clamp-3 text-[0.9375rem] leading-normal">{pick(o.summary, lang)}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Tag tone={o.category === "global_flagship" ? "course" : o.category === "feeder" ? "land" : "plain"}>{t.categories[o.category].short}</Tag>
        {o.subjects.slice(0, 3).map((s) => (
          <Tag key={s} className="px-1.5"><SubjectIcon id={s} className="size-3.5" /><span className="sr-only">{pick(getSubject(s).name, lang)}</span></Tag>
        ))}
        {age && <Tag>{age}</Tag>}
        <Tag><ModeIcon o={o} />{t.modes[o.mode]}</Tag>
      </div>
      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 border-t border-line pt-3 text-sm text-soft">
          <span className="min-w-0 truncate"><EditionDate olympiad={o} now={now} /></span>
          <span className="relative z-10 flex shrink-0 gap-0.5">
            <TargetButton slug={o.slug} name={o.shortName} compact />
            <CompareButton slug={o.slug} name={o.shortName} compact />
          </span>
        </div>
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
          <p className="font-serif text-3xl leading-none font-semibold num sm:mt-2 sm:text-center">
            {shown}
            <span className="sr-only"> {t.cards.outOf100}</span>
          </p>
          <ScoreBar match={match} className="flex-1 sm:mt-2 sm:w-[60px]" />
        </div>
      </div>
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-sans text-xl font-semibold">
            <Link href={`/olympiad/${o.slug}`} className="hover:text-course hover:underline hover:decoration-1 hover:underline-offset-4">{o.shortName}</Link>
            <span className="ml-2 text-base font-normal text-soft">{pick(o.name, lang)}</span>
          </h3>
          <VerificationBadge verification={o.verification} />
        </div>
        <p className="mt-1.5 max-w-[70ch] text-soft">{pick(o.summary, lang)}</p>
        <div className="mt-3 flex flex-wrap gap-2">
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
          <CompareButton slug={o.slug} name={o.shortName} />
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
