"use client";
import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { OLYMPIADS, getOlympiad } from "@/data/olympiads";
import { CHANGELOG } from "@/data/changelog";
import { getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { formatDate } from "@/i18n/format";
import { openQuestion } from "@/lib/describe";
import type { VerificationStatus } from "@/lib/types";
import { OlympiadLogo } from "../OlympiadLogo";
import { VerificationBadge } from "../VerificationBadge";
import { Out, PageHead } from "../ui";

const ORDER: VerificationStatus[] = ["verified", "needs_review", "unverified_template"];
const BAR: Record<VerificationStatus, string> = { verified: "bg-water", needs_review: "bg-land", unverified_template: "bg-line-strong" };

export function AuditView() {
  const { t, lang } = useT();
  const a = t.audit;
  const [filter, setFilter] = useState<VerificationStatus | "all">("needs_review");
  const count = (s: VerificationStatus) => OLYMPIADS.filter((o) => o.verification.status === s).length;
  const claims = OLYMPIADS.flatMap((o) => o.verification.checkedClaims);
  const official = claims.filter((c) => c.sourceType !== "secondary").length;
  const rows = OLYMPIADS.filter((o) => filter === "all" || o.verification.status === filter);

  return (
    <div className="shell">
      <PageHead title={a.title}><p>{a.intro}</p></PageHead>

      <section aria-label={a.summary} className="pb-14">
        <div className="flex h-12 gap-0.5 overflow-hidden rounded-lg" aria-hidden>
          {ORDER.map((s, i) => <span key={s} className={clsx("grow-x", BAR[s])} style={{ width: `${(count(s) / OLYMPIADS.length) * 100}%`, animationDelay: `${i * 150}ms` }} />)}
        </div>
        <dl className="mt-4 grid gap-6 sm:grid-cols-3">
          {ORDER.map((s) => (
            <div key={s}>
              <dt className="flex items-center gap-2 font-medium"><span aria-hidden className={clsx("size-3 rounded-sm", BAR[s])} />{t.status[s].label}</dt>
              <dd><span className="font-serif text-4xl font-semibold num">{count(s)}</span><span className="block max-w-[34ch] text-[0.9375rem] text-soft">{t.status[s].hint}</span></dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-[68ch]">{a.facts(claims.length, official)}</p>
        {lang !== "en" && <p className="mt-2 max-w-[68ch] text-soft">{t.app.evidenceEnglish}</p>}
      </section>

      <section className="border-t border-line pt-10 pb-14">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <h2>{a.every}</h2>
          <div role="group" aria-label={a.filter} className="flex flex-wrap gap-1">
            {(["needs_review", "unverified_template", "verified", "all"] as const).map((s) => (
              <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)} className={clsx("min-h-11 rounded-full px-4 text-[0.9375rem]", filter === s ? "bg-course text-course-ink" : "text-soft hover:bg-wash")}>
                {s === "all" ? a.all(OLYMPIADS.length) : `${t.status[s].label} (${count(s)})`}
              </button>
            ))}
          </div>
        </div>
        <ul>
          {rows.map((o) => {
            const v = o.verification;
            return (
              <li key={o.slug} className="grid gap-x-6 gap-y-2 border-t border-line py-4 md:grid-cols-[15rem_11rem_minmax(0,1fr)]">
                <p className="flex items-center gap-3">
                  <OlympiadLogo o={o} size={36} />
                  <span><Link href={`/olympiad/${o.slug}`} className="link font-medium">{o.shortName}</Link><span className="block text-sm text-soft">{pick(getSubject(o.primarySubject).name, lang)}</span></span>
                </p>
                <p><VerificationBadge verification={v} />{v.lastVerifiedDate && <span className="block text-sm text-soft">{formatDate(v.lastVerifiedDate, lang)}</span>}</p>
                <div className="text-[0.9375rem]">
                  <p lang="en">{v.sourceNotes}</p>
                  {v.openQuestions.length > 0 && <p className="mt-1 text-soft">{a.toConfirm(v.openQuestions.map((q) => openQuestion(q, lang)).join("; "))}</p>}
                  <p className="mt-1"><Out href={v.sourceUrl}>{new URL(v.sourceUrl).hostname.replace(/^www\./, "")}</Out>{v.urlStatus !== "opened" && <span className="text-soft"> ({v.urlStatus === "reference" ? a.reference : a.notOpened})</span>}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="border-t border-line pt-10 pb-14">
        <h2>{a.changelog}</h2>
        <p className="mt-2 mb-6 max-w-[62ch] text-soft">{a.changelogIntro}</p>
        <ol>
          {CHANGELOG.map((c, i) => (
            <li key={i} className="grid gap-x-6 gap-y-1 border-t border-line py-4 md:grid-cols-[15rem_minmax(0,1fr)]">
              <p className="font-medium">{a.kinds[c.kind]}<span className="block text-sm font-normal text-soft">{formatDate(c.date, lang)}{c.slug && `, ${getOlympiad(c.slug)?.shortName}`}</span></p>
              <div lang="en">
                <p>{c.change}</p>
                <p className="mt-1 text-[0.9375rem] text-soft">{c.why} {c.sourceUrl && <Out href={c.sourceUrl}>{a.source}</Out>}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line pt-10">
        <h2>{a.how}</h2>
        <div className="mt-4 grid gap-x-12 gap-y-6 md:grid-cols-2">
          {a.blocks.map(([title, body]) => <div key={title}><h3>{title}</h3><p className="mt-2 text-soft">{body}</p></div>)}
        </div>
      </section>
    </div>
  );
}
