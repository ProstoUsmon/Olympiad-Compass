"use client";
import { useState } from "react";
import clsx from "clsx";
import { Trash2 } from "lucide-react";
import { getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { formatDate } from "@/i18n/format";
import { store } from "@/lib/storage";
import { errorCounts } from "@/lib/tracker";
import { newId, useAppState } from "@/lib/useAppState";
import type { ErrorReason, Profile, SubjectId } from "@/lib/types";
import { Button, Choices, Field } from "./ui";

export function ErrorLogPanel({ profile, now }: { profile: Profile; now: string }) {
  const { t, lang } = useT();
  const p = t.planPage;
  const ERROR_REASONS = t.errorReasons;
  const { errors } = useAppState();
  const aims = [profile.primarySubject, ...profile.secondarySubjects];
  const [subject, setSubject] = useState<SubjectId>(profile.primarySubject);
  const [problem, setProblem] = useState("");
  const [reason, setReason] = useState<ErrorReason>("concept_gap");
  const [lesson, setLesson] = useState("");
  const [tried, setTried] = useState(false);
  const counts = errorCounts(errors);
  const top = counts[0]!;

  const save = () => {
    if (!problem.trim()) return setTried(true);
    store.set((s) => ({ ...s, errors: [{ id: newId(), date: now, subject, problem: problem.trim(), reason, lesson: lesson.trim(), fixed: false }, ...s.errors] }));
    setProblem("");
    setLesson("");
    setTried(false);
  };

  return (
    <div className="grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-6">
        <div>
          <h2>{p.missed}</h2>
          <p className="mt-2 text-soft">{p.missedHint}</p>
        </div>
        <Field label={p.problem} hint={p.problemHint} error={tried && !problem.trim() ? p.problemBad : undefined}>
          {(p) => <input {...p} className="field" value={problem} maxLength={200} onChange={(e) => setProblem(e.target.value)} />}
        </Field>
        {aims.length > 1 && (
          <Field label={p.subject}>
            {(p) => <select {...p} className="field" value={subject} onChange={(e) => setSubject(e.target.value as SubjectId)}>{aims.map((s) => <option key={s} value={s}>{pick(getSubject(s).name, lang)}</option>)}</select>}
          </Field>
        )}
        <Choices legend={p.why} value={reason} onChange={setReason} options={(Object.keys(ERROR_REASONS) as ErrorReason[]).map((v) => ({ value: v, label: ERROR_REASONS[v].label }))} />
        <Field label={p.next}>
          {(p) => <textarea {...p} className="field" rows={3} value={lesson} maxLength={500} onChange={(e) => setLesson(e.target.value)} />}
        </Field>
        <Button type="submit" tone="primary">{p.saveError}</Button>
      </form>

      <div>
        <h2>{p.pattern}</h2>
        {errors.length === 0 ? (
          <p className="mt-2 text-soft">{p.noErrors}</p>
        ) : (
          <>
            <dl className="mt-4 space-y-3">
              {counts.map((c) => (
                <div key={c.reason}>
                  <div className="flex justify-between gap-3"><dt>{ERROR_REASONS[c.reason].label}</dt><dd className="num text-soft">{c.count}</dd></div>
                  <div aria-hidden className="mt-1 h-2 rounded-full bg-line"><div className="h-full rounded-full bg-course" style={{ width: `${(c.count / Math.max(1, top.count)) * 100}%` }} /></div>
                </div>
              ))}
            </dl>
            <p className="mt-5 rounded-md bg-land-soft px-4 py-3"><span className="font-semibold text-land-ink">{p.most(ERROR_REASONS[top.reason].label)}</span> {ERROR_REASONS[top.reason].fix}</p>

            <h3 className="mt-9 mb-2">{p.entries}</h3>
            <ul>
              {errors.map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-3 border-t border-line py-3">
                  <label className="flex gap-3">
                    <input type="checkbox" className="mt-1 size-4.5 shrink-0 accent-(--course)" checked={e.fixed} onChange={() => store.set((s) => ({ ...s, errors: s.errors.map((x) => (x.id === e.id ? { ...x, fixed: !x.fixed } : x)) }))} />
                    <span>
                      <span className={clsx("block font-medium", e.fixed && "text-soft line-through")}>{e.problem}</span>
                      <span className="block text-sm text-soft">{pick(getSubject(e.subject).short, lang)}, {ERROR_REASONS[e.reason].label.toLowerCase()}, {formatDate(e.date, lang)}</span>
                      {e.lesson && <span className="mt-1 block text-[0.9375rem]">{e.lesson}</span>}
                    </span>
                  </label>
                  <button type="button" onClick={() => store.set((s) => ({ ...s, errors: s.errors.filter((x) => x.id !== e.id) }))} className="grid size-11 shrink-0 place-items-center rounded-md text-soft hover:bg-wash hover:text-stop">
                    <Trash2 aria-hidden className="size-4" /><span className="sr-only">{p.deleteX(e.problem)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-soft">{p.tickHint}</p>
          </>
        )}
      </div>
    </div>
  );
}
