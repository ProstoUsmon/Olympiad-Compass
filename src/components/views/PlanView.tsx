"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { hours } from "@/i18n/format";
import { matchOne } from "@/lib/matchingEngine";
import { generatePlan, weekNumber, type Plan } from "@/lib/planGenerator";
import { toast } from "@/lib/toast";
import { actions, useAppState, useReady, useTargets, useToday } from "@/lib/useAppState";
import type { Olympiad, Profile } from "@/lib/types";
import { DemoProfilesBar } from "../DemoProfilesBar";
import { ErrorLogPanel } from "../ErrorLogPanel";
import { ExportPanel } from "../ExportPanel";
import { OlympiadLogo } from "../OlympiadLogo";
import { PrintBrief } from "../PrintBrief";
import { ProgressPanel } from "../ProgressPanel";
import { MilestoneList, StudyPlannerBoard } from "../StudyPlannerBoard";
import { VerificationBadge } from "../VerificationBadge";
import { Button, ButtonLink, Notice, PageHead, Ring, Tabs } from "../ui";

type Tab = "plan" | "progress" | "errors" | "export";

export function PlanView() {
  const { t } = useT();
  const ready = useReady();
  const { profile } = useAppState();
  if (!ready) return <div className="shell"><PageHead title={t.planPage.title} /><div className="min-h-[30rem]" /></div>;
  if (!profile)
    return (
      <div className="shell">
        <PageHead title={t.planPage.title}><p>{t.planPage.needProfile}</p></PageHead>
        <ButtonLink href="/onboarding" tone="primary">{t.planPage.setUp}</ButtonLink>
        <div className="mt-10 max-w-4xl"><DemoProfilesBar go="/plan" /></div>
      </div>
    );
  return <Planner profile={profile} />;
}

function Planner({ profile }: { profile: Profile }) {
  const { t, lang } = useT();
  const p = t.planPage;
  const now = useToday();
  const state = useAppState();
  const targets = useTargets();
  const [tab, setTab] = useState<Tab>("plan");
  const plan = useMemo(() => generatePlan(profile, targets, state.planStart ?? now, lang), [profile, targets, state.planStart, now, lang]);
  const upcoming = plan.milestones.filter((m) => m.date >= now || !state.milestonesDone.includes(m.id));
  const split = plan.split.map((s) => `${pick(getSubject(s.subject).short, lang)} ${s.percent}%`).join(", ");

  return (
    <div className="shell">
      <PrintBrief profile={profile} targets={targets} plan={plan} now={now} done={state.topicsDone} />
      <div className="print:hidden">
        <PageHead title={p.titleFor(profile.name)}>
          <p>{p.intro(hours(plan.weeklyMinutes, lang), split, weekNumber(plan, now))} <Link href="/onboarding" className="link">{p.change}</Link></p>
        </PageHead>

        <Tabs<Tab> label={p.sections} value={tab} onChange={setTab} className="mb-10" tabs={(["plan", "progress", "errors", "export"] as const).map((id) => ({ id, label: p.tabs[id] }))} />

        <div key={tab} role="tabpanel" className="enter">
          {tab === "plan" && (
            <>
              <Guard plan={plan} targets={targets} />
              <section className="pb-14">
                <h2>{p.targets}</h2>
                <Targets profile={profile} targets={targets} now={now} />
              </section>
              <section className="border-t border-line pt-10 pb-14">
                <h2 className="mb-5">{p.phases}</h2>
                <StudyPlannerBoard plan={plan} now={now} />
              </section>
              <section className="border-t border-line pt-10">
                <h2>{p.dates}</h2>
                <p className="mt-2 mb-5 max-w-[62ch] text-soft">{p.datesHint}</p>
                <div className="max-w-3xl"><MilestoneList milestones={upcoming} /></div>
              </section>
            </>
          )}
          {tab === "progress" && <ProgressPanel profile={profile} plan={plan} now={now} />}
          {tab === "errors" && <ErrorLogPanel profile={profile} now={now} />}
          {tab === "export" && <ExportPanel profile={profile} targets={targets} plan={plan} now={now} />}
        </div>
      </div>
    </div>
  );
}

function Guard({ plan, targets }: { plan: Plan; targets: Olympiad[] }) {
  const { t } = useT();
  const p = t.planPage;
  const { main, feeder } = plan.suggestion ?? { main: null, feeder: null };
  const pair = [main, feeder].filter((o): o is Olympiad => o !== null);
  const missing = pair.filter((o) => !targets.includes(o));
  if (plan.warnings.length === 0 && pair.length === 0) return null;
  return (
    <div className="mb-10 max-w-3xl space-y-3">
      {plan.warnings.map((w) => <Notice key={w.title} tone={w.severity === "high" ? "stop" : "ochre"} title={w.title}>{w.detail}</Notice>)}
      {missing.length > 0 && pair[0] && (
        <Notice tone="land" title={targets.length === 0 ? p.pairStart : p.pairFits}>
          <p>{p.pairText(pair[0].shortName, pair[1]?.shortName ?? null)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {missing.map((o) => <Button key={o.slug} onClick={() => { actions.toggleTarget(o.slug); toast(t.toast.added(o.shortName)); }}>{p.addX(o.shortName)}</Button>)}
          </div>
        </Notice>
      )}
    </div>
  );
}

function Targets({ profile, targets, now }: { profile: Profile; targets: Olympiad[]; now: string }) {
  const { t, lang } = useT();
  const p = t.planPage;
  if (targets.length === 0)
    return (
      <div className="mt-3">
        <p className="mb-4 max-w-[60ch] text-soft">{p.noTargets}</p>
        <ButtonLink href="/explore" tone="primary">{p.choose}</ButtonLink>
      </div>
    );
  return (
    <ul className="mt-5">
      {targets.map((o, i) => {
        const m = matchOne(profile, o, now, lang);
        return (
          <li key={o.slug} className="enter grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4 border-t border-line py-4" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-center gap-3">
              <OlympiadLogo o={o} size={48} />
              <Ring value={m.score} size={44} stroke={4} label={t.cards.scoreLabel(m.score)}>{m.score}</Ring>
            </div>
            <div>
              <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1"><Link href={`/olympiad/${o.slug}`} className="link text-lg font-medium">{o.shortName}</Link><span className="text-soft">{pick(o.name, lang)}</span><VerificationBadge verification={o.verification} /></p>
              <p className="mt-1 max-w-[65ch]">{m.nextStep}</p>
            </div>
            <button type="button" onClick={() => { actions.toggleTarget(o.slug); toast(t.toast.removed(o.shortName)); }} className="grid size-11 place-items-center rounded-lg text-soft hover:bg-wash hover:text-ink"><X aria-hidden className="size-4" /><span className="sr-only">{p.remove(o.shortName)}</span></button>
          </li>
        );
      })}
    </ul>
  );
}
