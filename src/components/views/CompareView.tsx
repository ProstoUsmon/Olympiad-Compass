"use client";
import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { OLYMPIADS, getOlympiad } from "@/data/olympiads";
import { SUBJECTS, getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { partName, registersText, roundLength, roundName, ruleText, teamText, ageBadge } from "@/lib/describe";
import { matchOne } from "@/lib/matchingEngine";
import { actions, useAppState, useReady, useToday } from "@/lib/useAppState";
import type { Olympiad } from "@/lib/types";
import { EditionDate } from "../EditionDate";
import { ScoreBar } from "../MatchBreakdownCard";
import { OlympiadLogo } from "../OlympiadLogo";
import { VerificationBadge } from "../VerificationBadge";
import { Button, Field, PageHead } from "../ui";

const PRESETS = [
  { label: "IMO, APMO, KhIMIO", slugs: ["imo", "apmo", "khimio"] },
  { label: "IJSO, IOAA Jr, JBMO", slugs: ["ijso", "ioaa-junior", "jbmo"] },
  { label: "IOI, IOAI, EJOI", slugs: ["ioi", "ioai", "ejoi"] },
];

export function CompareView() {
  const { t, lang } = useT();
  const c = t.compare;
  const ready = useReady();
  const state = useAppState();
  const now = useToday();
  const profile = ready ? state.profile : null;
  const items = useMemo(() => state.compare.map(getOlympiad).filter((o): o is Olympiad => o !== undefined), [state.compare]);

  const rows: { label: string; cell: (o: Olympiad) => ReactNode }[] = [
    ...(profile ? [{ label: c.rows.match, cell: (o: Olympiad) => { const m = matchOne(profile, o, now, lang); return <><span className="font-serif text-3xl font-semibold num">{m.score}</span><ScoreBar match={m} className="mt-1 max-w-32" /></>; } }] : []),
    { label: c.rows.subject, cell: (o) => o.subjects.map((s) => pick(getSubject(s).short, lang)).join(", ") },
    { label: c.rows.type, cell: (o) => t.categories[o.category].label },
    { label: c.rows.age, cell: (o) => <><span className="font-medium">{ageBadge(o, lang) ?? t.engine.rule.noLimit}</span><span className="mt-1 block text-sm text-soft">{ruleText(o, lang)}</span></> },
    { label: c.rows.enter, cell: (o) => t.formats[o.entryFormat].label },
    { label: c.rows.team, cell: (o) => <><span>{t.teamKinds[o.team.kind]}</span><span className="mt-1 block text-sm text-soft">{teamText(o, lang)}</span></> },
    { label: c.rows.mode, cell: (o) => t.modes[o.mode] },
    { label: c.rows.registers, cell: (o) => registersText(o, lang) },
    { label: c.rows.exam, cell: (o) => <>{o.exam.weighting.map((w) => `${partName(w.part, lang)} ${w.percent}%`).join(", ")}{o.exam.estimate && <span className="block text-sm text-soft">{c.estimate}</span>}</> },
    { label: c.rows.length, cell: (o) => o.exam.rounds.map((r, i) => <span key={i} className="block">{roundName(r, lang)}: {roundLength(r, lang)}</span>) },
    { label: c.rows.prep, cell: (o) => `${t.intensity[o.prep.intensity]}, ${t.common.hoursRange(o.prep.hours[0], o.prep.hours[1])}` },
    { label: c.rows.next, cell: (o) => <EditionDate olympiad={o} now={now} /> },
    { label: c.rows.site, cell: (o) => (o.website ? <a href={o.website} target="_blank" rel="noreferrer noopener" className="link inline-flex items-center gap-1 break-all">{new URL(o.website).hostname.replace(/^www\./, "")}<ArrowUpRight aria-hidden className="size-3.5 shrink-0" /></a> : <span className="text-soft">{t.common.noOfficialSite}</span>) },
    { label: c.rows.data, cell: (o) => <VerificationBadge verification={o.verification} /> },
  ];

  return (
    <div className="shell">
      <PageHead title={c.title}><p>{c.intro}</p></PageHead>

      <div className="mb-8 w-full max-w-sm">
        <Field label={items.length < 3 ? c.add : c.limit}>
          {(p) => (
            <select {...p} className="field" value="" disabled={items.length >= 3} onChange={(e) => e.target.value && actions.toggleCompare(e.target.value)}>
              <option value="">{c.choose}</option>
              {SUBJECTS.map((s) => (
                <optgroup key={s.id} label={pick(s.name, lang)}>
                  {OLYMPIADS.filter((o) => o.primarySubject === s.id && !state.compare.includes(o.slug)).map((o) => <option key={o.slug} value={o.slug}>{o.shortName}</option>)}
                </optgroup>
              ))}
            </select>
          )}
        </Field>
      </div>

      {ready && items.length === 0 && (
        <div className="rounded-xl bg-wash p-6">
          <p className="font-medium">{c.empty}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {PRESETS.map((p) => <Button key={p.label} onClick={() => p.slugs.forEach(actions.toggleCompare)}>{p.label}</Button>)}
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div className="scroll-x enter" tabIndex={0} role="region" aria-label={c.table}>
          <table className="w-full table-fixed border-collapse text-left" style={{ minWidth: `${8 + items.length * 14}rem` }}>
            <colgroup><col style={{ width: "9.5rem" }} />{items.map((o) => <col key={o.slug} />)}</colgroup>
            <thead>
              <tr>
                <td className="sticky left-0 bg-paper" />
                {items.map((o) => (
                  <th key={o.slug} scope="col" className="px-4 pb-4 align-top font-normal">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <OlympiadLogo o={o} size={48} />
                        <Link href={`/olympiad/${o.slug}`} className="font-serif text-2xl leading-tight font-semibold hover:text-course hover:underline hover:decoration-1 hover:underline-offset-4">{o.shortName}</Link>
                      </div>
                      <button type="button" onClick={() => actions.toggleCompare(o.slug)} className="-mt-1 -mr-2 grid size-10 shrink-0 place-items-center rounded-lg text-soft hover:bg-wash hover:text-ink">
                        <X aria-hidden className="size-4" /><span className="sr-only">{c.remove(o.shortName)}</span>
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-t border-line align-top">
                  <th scope="row" className="sticky left-0 bg-paper py-3.5 pr-4 font-normal text-soft">{r.label}</th>
                  {items.map((o) => <td key={o.slug} className="px-4 py-3.5 text-[0.9375rem]">{r.cell(o)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
