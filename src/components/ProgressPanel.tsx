"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { formatDate, formatShort, hours as fmtHours } from "@/i18n/format";
import { addDays, weekStart } from "@/lib/dates";
import { store } from "@/lib/storage";
import { toast } from "@/lib/toast";
import { progressOn } from "@/lib/tracker";
import { newId, useAppState } from "@/lib/useAppState";
import type { Plan } from "@/lib/planGenerator";
import type { Profile, Stream, SubjectId } from "@/lib/types";
import { Button, Field } from "./ui";

export function ProgressPanel({ profile, plan, now }: { profile: Profile; plan: Plan; now: string }) {
  const { t, lang } = useT();
  const p = t.planPage;
  const STREAMS = t.streams;
  const hours = (m: number) => fmtHours(m, lang);
  const { logs, planStart } = useAppState();
  const progress = progressOn(logs, profile, plan.weeklyMinutes, planStart ?? now, now);
  const aims = [profile.primarySubject, ...profile.secondarySubjects];
  const [date, setDate] = useState<string | null>(null); // null follows today, even if the tab stays open overnight
  const [minutes, setMinutes] = useState("60");
  const [stream, setStream] = useState<Stream>("drills");
  const [subject, setSubject] = useState<SubjectId>(profile.primarySubject);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const day = date ?? now;
  const amount = Number(minutes);
  const badMinutes = !Number.isInteger(amount) || amount < 5 || amount > 900;
  const badDate = !/^\d{4}-\d{2}-\d{2}$/.test(day) || day > now;

  const save = () => {
    if (badMinutes || badDate) return setTried(true);
    store.set((s) => ({ ...s, logs: [...s.logs, { id: newId(), date: day, minutes: amount, stream, subject, note: note.trim() }].sort((a, b) => b.date.localeCompare(a.date)) }));
    setNote("");
    setDate(null);
    setTried(false);
    toast(t.toast.saved);
  };

  const weeks = Array.from({ length: 8 }, (_, i) => {
    const start = addDays(weekStart(now), -7 * (7 - i));
    const total = logs.filter((l) => l.date >= start && l.date <= addDays(start, 6)).reduce((s, l) => s + l.minutes, 0);
    return { start, total };
  });
  const peak = Math.max(plan.weeklyMinutes, ...weeks.map((w) => w.total), 60);

  return (
    <div className="grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-6">
        <h2>{p.log}</h2>
        <div className="grid grid-cols-2 gap-4">
          <Field label={p.date} error={tried && badDate ? p.dateBad : undefined}>
            {(p) => <input {...p} type="date" className="field" value={day} max={now} onChange={(e) => setDate(e.target.value)} />}
          </Field>
          <Field label={p.minutes} error={tried && badMinutes ? p.minutesBad : undefined}>
            {(p) => <input {...p} className="field num" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, "").slice(0, 3))} />}
          </Field>
          <Field label={p.kind}>
            {(p) => <select {...p} className="field" value={stream} onChange={(e) => setStream(e.target.value as Stream)}>{(Object.keys(STREAMS) as Stream[]).map((s) => <option key={s} value={s}>{STREAMS[s].label}</option>)}</select>}
          </Field>
          <Field label={p.subject}>
            {(p) => <select {...p} className="field" value={subject} onChange={(e) => setSubject(e.target.value as SubjectId)}>{aims.map((s) => <option key={s} value={s}>{pick(getSubject(s).name, lang)}</option>)}</select>}
          </Field>
        </div>
        <Field label={p.note}>
          {(p) => <input {...p} className="field" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />}
        </Field>
        <Button type="submit" tone="primary">{p.saveSession}</Button>
      </form>

      <div>
        <h2>{p.pace}</h2>
        <p className="mt-2 text-lg">{t.planText.pace[progress.pace.state]}</p>
        <dl className="mt-5 grid grid-cols-2 gap-6">
          <div><dt className="text-soft">{p.thisWeek}</dt><dd className="font-serif text-3xl font-semibold num">{hours(progress.weekMinutes)}<span className="block font-sans text-[0.9375rem] font-normal text-soft">{p.of(hours(plan.weeklyMinutes))}</span></dd></div>
          <div><dt className="text-soft">{p.streak}</dt><dd className="font-serif text-3xl font-semibold num">{p.days(progress.streak)}<span className="block font-sans text-[0.9375rem] font-normal text-soft">{p.streakHint}</span></dd></div>
        </dl>

        {logs.length > 0 && (
          <>
            <h3 className="mt-9 mb-3">{p.eight}</h3>
            <div className="relative grid h-40 grid-cols-8 items-end gap-2 border-b border-line-strong" role="img" aria-label={p.chartLabel(weeks.map((w) => `${formatShort(w.start, lang)}, ${hours(w.total)}`).join("; "))}>
              {plan.weeklyMinutes > 0 && <span className="absolute inset-x-0 border-t-2 border-dashed border-line-strong" style={{ bottom: `${(plan.weeklyMinutes / peak) * 100}%` }} />}
              {weeks.map((w) => <span key={w.start} title={`${formatShort(w.start, lang)}: ${hours(w.total)}`} className="grow-y relative rounded-t bg-course" style={{ height: `${(w.total / peak) * 100}%` }} />)}
            </div>
            <div aria-hidden className="mt-1.5 grid grid-cols-8 gap-2 text-center text-xs text-soft num">{weeks.map((w) => <span key={w.start}>{formatShort(w.start, lang)}</span>)}</div>
            <p className="mt-2 text-sm text-soft">{p.goalLine}</p>

            <h3 className="mt-9 mb-2">{p.recent}</h3>
            <ul>
              {logs.slice(0, 10).map((l) => (
                <li key={l.id} className="flex items-start justify-between gap-3 border-t border-line py-2.5">
                  <p>{p.sessionText(hours(l.minutes), STREAMS[l.stream].label, pick(getSubject(l.subject).short, lang))}<span className="block text-sm text-soft">{formatDate(l.date, lang)}{l.note && `. ${l.note}`}</span></p>
                  <button type="button" onClick={() => store.set((s) => ({ ...s, logs: s.logs.filter((x) => x.id !== l.id) }))} className="grid size-11 shrink-0 place-items-center rounded-md text-soft hover:bg-wash hover:text-stop"><Trash2 aria-hidden className="size-4" /><span className="sr-only">{p.deleteSession(formatDate(l.date, lang))}</span></button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
