"use client";
import { useRef, useState } from "react";
import { SUBJECTS } from "@/data/subjects";
import { COUNTRIES, countryName } from "@/data/countries";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { monthTitle } from "@/i18n/format";
import { DAY_KEYS, LEVEL_ORDER } from "@/lib/labels";
import { today } from "@/lib/dates";
import { DAY_LIMIT } from "@/lib/planGenerator";
import { profileSchema } from "@/lib/schemas";
import type { DayLoad, Horizon, Level, Profile, SchoolType, SubjectId, Support } from "@/lib/types";
import { Button, Choices, Field } from "./ui";

type Draft = Omit<Profile, "age" | "grade" | "ageAsOf" | "primarySubject"> & { age: string; grade: string; primarySubject: SubjectId | "" };

const BLANK: Draft = {
  name: "", handle: "", age: "", birthMonth: null, grade: "",
  school: { name: "", type: "public_general", support: "teacher_only" },
  country: "", region: "", residency: "citizen", girlsContests: false,
  primarySubject: "", secondarySubjects: [], level: "foundation",
  weeklyHours: 6, horizon: "1_year",
  days: { mon: "light", tue: "light", wed: "light", thu: "light", fri: "light", sat: "free", sun: "free" },
};

const STEPS = [
  { fields: ["name", "age", "grade"] },
  { fields: ["school.name"] },
  { fields: ["country"] },
  { fields: ["primarySubject", "secondarySubjects"] },
  { fields: ["days"] },
] as const;

const toProfile = (d: Draft): unknown => ({
  ...d,
  age: Number(d.age || NaN),
  grade: Number(d.grade || NaN),
  ageAsOf: today(),
  secondarySubjects: d.secondarySubjects.filter((s) => s !== d.primarySubject),
});

function check(draft: Draft, MESSAGES: Record<string, string>): { profile: Profile | null; errors: Record<string, string> } {
  const parsed = profileSchema.safeParse(toProfile(draft));
  const errors: Record<string, string> = {};
  if (!parsed.success) for (const i of parsed.error.issues) errors[i.path.join(".")] ??= MESSAGES[i.path.join(".")] ?? i.message;
  if (Object.values(draft.days).every((d) => d === "blocked")) errors.days = MESSAGES.days!;
  return { profile: parsed.success && Object.keys(errors).length === 0 ? parsed.data : null, errors };
}

export const WIZARD_STEPS = STEPS.length;

export function ProfileWizard({ initial, onSave, compact = false, onStep, finalLabel, seed }: {
  initial: Profile | null;
  onSave: (profile: Profile) => void;
  /** Hide the step bar when the page shows its own progress. */
  compact?: boolean;
  onStep?: (step: number) => void;
  finalLabel?: string;
  /** Answers kept from an earlier visit to the same form. */
  seed?: Profile | null;
}) {
  const { t, lang } = useT();
  const w = t.wizard;
  const MESSAGES: Record<string, string> = { ...w.errors, "school.name": w.errors.school };
  const [draft, setDraft] = useState<Draft>(() => { const from = initial ?? seed; return from ? { ...from, age: String(from.age), grade: String(from.grade) } : BLANK; });
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const setSchool = (change: Partial<Draft["school"]>) => setDraft((d) => ({ ...d, school: { ...d.school, ...change } }));
  const { profile, errors } = check(draft, MESSAGES);
  const show = (field: string) => (tried ? errors[field] : undefined);
  const stepHasErrors = (i: number) => STEPS[i]!.fields.some((f) => errors[f]);

  const goTo = (i: number) => {
    setStep(i);
    onStep?.(i);
    setTried(false);
    requestAnimationFrame(() => heading.current?.focus());
  };
  const next = () => {
    if (stepHasErrors(step)) return setTried(true);
    if (step < STEPS.length - 1) return goTo(step + 1);
    if (profile) return onSave(profile);
    const broken = STEPS.findIndex((_, i) => stepHasErrors(i)); // Something on an earlier page was skipped.
    goTo(Math.max(0, broken));
    setTried(true);
  };

  const toggleSecond = (id: SubjectId) =>
    set("secondarySubjects", draft.secondarySubjects.includes(id) ? draft.secondarySubjects.filter((s) => s !== id) : [...draft.secondarySubjects, id]);
  const extras = draft.secondarySubjects.filter((s) => s !== draft.primarySubject);
  const capacity = DAY_KEYS.reduce((sum, d) => sum + DAY_LIMIT[draft.days[d]], 0) / 60;

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); next(); }} className="max-w-2xl">
      <ol className={compact ? "sr-only" : "mb-8 grid grid-cols-5 gap-2"} aria-label={w.stepsLabel}>
        {STEPS.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              aria-current={i === step ? "step" : undefined}
              disabled={i > step && !initial && STEPS.slice(0, i).some((_, j) => stepHasErrors(j))}
              onClick={() => goTo(i)}
              className={`w-full border-t-4 pt-2 text-left text-sm transition-colors duration-300 sm:text-base ${i <= step ? "border-course" : "border-line"} ${i === step ? "font-semibold text-course" : "text-soft"}`}
            >
              {w.steps[i]}
            </button>
          </li>
        ))}
      </ol>

      <h2 ref={heading} tabIndex={-1} className="mb-6 outline-none">
        {w.headings[step]}
      </h2>

      <div key={step} className="enter space-y-7">
        {step === 0 && (
          <>
            <Field label={w.name} hint={w.nameHint} error={show("name")}>
              {(p) => <input {...p} className="field" autoComplete="name" value={draft.name} onChange={(e) => set("name", e.target.value)} />}
            </Field>
            <div className="grid gap-x-4 gap-y-7 sm:grid-cols-3">
              <Field label={w.age} error={show("age")}>
                {(p) => <input {...p} className="field num" inputMode="numeric" value={draft.age} onChange={(e) => set("age", e.target.value.replace(/\D/g, "").slice(0, 2))} />}
              </Field>
              <Field label={w.birthMonth}>
                {(p) => (
                  <select {...p} className="field" value={draft.birthMonth ?? ""} onChange={(e) => set("birthMonth", e.target.value ? Number(e.target.value) : null)}>
                    <option value="">{w.skip}</option>
                    {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{monthTitle(i + 1, lang)}</option>)}
                  </select>
                )}
              </Field>
              <Field label={w.grade} error={show("grade")}>
                {(p) => <input {...p} className="field num" inputMode="numeric" value={draft.grade} onChange={(e) => set("grade", e.target.value.replace(/\D/g, "").slice(0, 2))} />}
              </Field>
            </div>
            <p className="text-sm text-soft">{w.ageNote}</p>
            <Field label={w.handle} hint={w.handleHint}>
              {(p) => <input {...p} className="field" value={draft.handle} maxLength={120} onChange={(e) => set("handle", e.target.value)} />}
            </Field>
          </>
        )}

        {step === 1 && (
          <>
            <Field label={w.schoolName} hint={w.schoolHint} error={show("school.name")}>
              {(p) => <input {...p} className="field" value={draft.school.name} maxLength={160} placeholder={w.schoolPlaceholder} onChange={(e) => setSchool({ name: e.target.value })} />}
            </Field>
            <Choices legend={w.schoolType} value={draft.school.type} onChange={(type) => setSchool({ type })} options={(Object.keys(t.schoolTypes) as SchoolType[]).map((v) => ({ value: v, label: t.schoolTypes[v] }))} />
            <Choices legend={w.support} hint={w.supportHint} value={draft.school.support} onChange={(support) => setSchool({ support })} columns="sm:grid-cols-3" options={(Object.keys(t.support) as Support[]).map((v) => ({ value: v, ...t.support[v] }))} />
          </>
        )}

        {step === 2 && (
          <>
            <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2">
              <Field label={w.country} error={show("country")}>
                {(p) => (
                  <select {...p} className="field" value={draft.country} onChange={(e) => set("country", e.target.value)}>
                    <option value="">{w.chooseCountry}</option>
                    {COUNTRIES.map((c) => ({ code: c.code, name: countryName(c.code, lang) })).sort((a, b) => (a.code === "UZ" ? -1 : b.code === "UZ" ? 1 : a.name.localeCompare(b.name, lang))).map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                  </select>
                )}
              </Field>
              <Field label={w.region}>
                {(p) => <input {...p} className="field" value={draft.region} maxLength={80} onChange={(e) => set("region", e.target.value)} />}
              </Field>
            </div>
            <Choices
              legend={w.citizenship}
              hint={w.citizenshipHint}
              value={draft.residency}
              onChange={(v) => set("residency", v)}
              columns="sm:grid-cols-1"
              options={[
                { value: "citizen", label: w.residency.citizen },
                { value: "resident_non_citizen", label: w.residency.resident_non_citizen },
                { value: "citizen_abroad", label: w.residency.citizen_abroad },
              ]}
            />
          </>
        )}

        {step === 3 && (
          <>
            <Field label={w.main} error={show("primarySubject")}>
              {(p) => (
                <select {...p} className="field" value={draft.primarySubject} onChange={(e) => set("primarySubject", e.target.value as SubjectId | "")}>
                  <option value="">{w.chooseMain}</option>
                  {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{pick(s.name, lang)}</option>)}
                </select>
              )}
            </Field>
            <fieldset>
              <legend className="mb-1.5 font-medium">{w.second}</legend>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.filter((s) => s.id !== draft.primarySubject).map((s) => {
                  const on = extras.includes(s.id);
                  return (
                    <label key={s.id} className={`flex min-h-11 items-center gap-2 rounded-full border px-4 ${on ? "border-course bg-course-soft" : "border-line-strong"} ${!on && extras.length >= 2 ? "opacity-50" : ""}`}>
                      <input type="checkbox" className="size-4 accent-(--course)" checked={on} disabled={!on && extras.length >= 2} onChange={() => toggleSecond(s.id)} />
                      {pick(s.short, lang)}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <Choices legend={w.level} hint={w.levelHint} value={draft.level} onChange={(v) => set("level", v)} options={(LEVEL_ORDER as Level[]).map((v) => ({ value: v, ...t.levels[v] }))} />
            <label className="flex min-h-11 items-center gap-3">
              <input type="checkbox" className="size-4.5 accent-(--course)" checked={draft.girlsContests} onChange={(e) => set("girlsContests", e.target.checked)} />
              {w.girls}
            </label>
          </>
        )}

        {step === 4 && (
          <>
            <Field label={w.hours(draft.weeklyHours)} hint={w.hoursHint}>
              {(p) => <input {...p} type="range" min={3} max={35} step={1} value={draft.weeklyHours} onChange={(e) => set("weeklyHours", Number(e.target.value))} className="h-11 w-full accent-(--course)" />}
            </Field>
            <Choices legend={w.horizon} value={draft.horizon} onChange={(v) => set("horizon", v)} columns="sm:grid-cols-3" options={(Object.keys(t.horizons) as Horizon[]).map((v) => ({ value: v, label: t.horizons[v] }))} />
            <fieldset>
              <legend className="mb-1.5 font-medium">{w.week}</legend>
              <p className="mb-3 text-sm text-soft">{w.weekHint}</p>
              <div className="divide-y divide-line border-y border-line">
                {DAY_KEYS.map((d) => (
                  <div key={d} role="radiogroup" aria-label={t.days[d].label} className="grid grid-cols-[3.5rem_repeat(3,minmax(0,1fr))] items-center sm:grid-cols-[9rem_repeat(3,minmax(0,1fr))]">
                    <span><span className="sm:hidden">{t.days[d].short}</span><span className="max-sm:hidden">{t.days[d].label}</span></span>
                    {(Object.keys(t.dayLoads) as DayLoad[]).map((load) => (
                      <label key={load} className="flex min-h-11 items-center gap-2">
                        <input type="radio" name={`day-${d}`} className="size-4 accent-(--course)" checked={draft.days[d] === load} onChange={() => set("days", { ...draft.days, [d]: load })} />
                        {t.dayLoads[load]}
                      </label>
                    ))}
                  </div>
                ))}
              </div>
              {show("days") && <p className="mt-2 text-sm text-stop">{errors.days}</p>}
              {!errors.days && draft.weeklyHours > capacity && <p className="mt-3 rounded bg-ochre-soft px-3 py-2 text-ochre">{w.capacity(capacity, draft.weeklyHours)}</p>}
            </fieldset>
          </>
        )}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Button type="submit" tone="primary">{step < STEPS.length - 1 ? w.next : (finalLabel ?? w.save)}</Button>
        {step > 0 && <Button onClick={() => goTo(step - 1)}>{w.back}</Button>}
        {initial && step < STEPS.length - 1 && profile && <Button tone="quiet" onClick={() => onSave(profile)}>{w.save}</Button>}
      </div>
    </form>
  );
}
