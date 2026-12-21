"use client";
import { shrink } from "@/lib/photo";
import { celebrate } from "@/lib/celebrate";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Camera, Medal, Pencil, Plus, Trash2, X } from "lucide-react";
import clsx from "clsx";
import { countryName } from "@/data/countries";
import { SUBJECTS, getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { hours } from "@/i18n/format";
import { completeness } from "@/lib/profileScore";
import { LINK_KINDS, SPOKEN, aboutSchema } from "@/lib/schemas";
import { store } from "@/lib/storage";
import { toast } from "@/lib/toast";
import { newId, useAppState, useReady, useToday } from "@/lib/useAppState";
import type { About, Achievement, SubjectId } from "@/lib/types";
import { DemoProfilesBar } from "../DemoProfilesBar";
import { BackupButtons } from "../ExportPanel";
import { RestoreBackup } from "../RestoreBackup";
import { SubjectIcon } from "../SubjectIcon";
import { AVATAR_COLORS, Avatar, Button, ButtonLink, Empty, Field, PageHead, Ring, Tag } from "../ui";

/** Crops a photo to a square and shrinks it to 256 px, as JPEG, before it is stored. */

export function ProfileView() {
  const { t, lang } = useT();
  const p = t.profile;
  const ready = useReady();
  const state = useAppState();
  const now = useToday();
  const profile = ready ? state.profile : null;
  const [draft, setDraft] = useState<About>(state.about);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [interest, setInterest] = useState("");
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!dirty) setDraft(state.about);
  }, [state.about, dirty]);

  if (!ready) return <div className="shell"><PageHead title={p.title} /><div className="min-h-[30rem]" /></div>;
  if (!profile)
    return (
      <div className="shell">
        <PageHead title={p.title} />
        <Empty title={p.none} action={<ButtonLink href="/onboarding" tone="primary">{t.nav.setUp}</ButtonLink>}><p>{p.noneBody}</p></Empty>
        <div className="mt-10"><DemoProfilesBar go="/profile" /></div>
      </div>
    );

  const edit = (change: Partial<About>) => {
    setDraft((d) => ({ ...d, ...change }));
    setDirty(true);
  };
  const save = () => {
    const parsed = aboutSchema.safeParse({ ...draft, links: draft.links.filter((l) => l.url.trim()) });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setError(issue?.path[0] === "username" ? p.usernameBad : issue?.path[0] === "links" ? t.community.badLink : (issue?.message ?? t.toast.failed));
      return;
    }
    if (parsed.data.links.some((l) => !l.url.startsWith("https://"))) return setError(t.community.badLink);
    setError("");
    store.set((s) => ({ ...s, about: parsed.data }));
    setDirty(false);
    toast(p.saved);
  };
  const pickPhoto = async (f: File | undefined) => {
    if (!f) return;
    try {
      const data = await shrink(f);
      if (data.length > 400_000) throw new Error("too big");
      setDraft((d) => ({ ...d, photo: data }));
      setDirty(true);
    } catch {
      toast(p.photoError, "stop");
    }
  };
  const addInterest = () => {
    const v = interest.trim().slice(0, 30);
    if (!v || draft.interests.includes(v) || draft.interests.length >= 10) return setInterest("");
    edit({ interests: [...draft.interests, v] });
    setInterest("");
  };

  const percent = completeness(profile, draft);
  const logged = state.logs.reduce((s, l) => s + l.minutes, 0);
  const subjects: SubjectId[] = [profile.primarySubject, ...profile.secondarySubjects];

  return (
    <div className="shell pb-24">
      {/* Profile card */}
      <section className="enter relative mt-8 overflow-hidden rounded-2xl border border-line" style={{ ["--hue" as string]: getSubject(profile.primarySubject).hue }}>
        <div className="logo-emblem h-28 sm:h-36">
          <svg aria-hidden viewBox="0 0 800 140" preserveAspectRatio="none" className="size-full">
            {[0, 1, 2, 3].map((i) => <path key={i} className="logo-line contour-draw" fill="none" strokeWidth="1.4" style={{ animationDelay: `${i * 140}ms` }} d={`M0 ${110 - i * 22}C160 ${60 - i * 18} 300 ${140 - i * 20} 460 ${95 - i * 22}S700 ${40 - i * 15} 800 ${80 - i * 20}`} />)}
          </svg>
        </div>
        <div className="flex flex-col gap-5 px-5 pb-6 sm:flex-row sm:items-end sm:px-8">
          <div className="relative -mt-14 shrink-0 self-start sm:-mt-16">
            <span className="block rounded-full bg-paper p-1.5">
              <span className="relative block">
                <Ring value={percent} size={124} stroke={5} label={p.complete(percent)}>{""}</Ring>
                <span className="absolute inset-[9px]"><Avatar name={profile.name} photo={draft.photo} color={draft.color} size={106} /></span>
              </span>
            </span>
            <button type="button" onClick={() => file.current?.click()} className="absolute right-1 bottom-1 grid size-10 place-items-center rounded-full bg-course text-course-ink shadow-lg hover:brightness-110">
              <Camera aria-hidden className="size-5" /><span className="sr-only">{p.choose}</span>
            </button>
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)]">{profile.name}</h1>
            <p className="text-soft">{[draft.username && `@${draft.username}`, profile.school.name, [draft.city || profile.region, countryName(profile.country, lang)].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {subjects.map((s) => <Tag key={s}><SubjectIcon id={s} className="size-3.5" />{pick(getSubject(s).name, lang)}</Tag>)}
              <Tag tone="course">{t.levels[profile.level].label}</Tag>
            </div>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <p className="text-sm font-medium num">{p.complete(percent)}</p>
            <ButtonLink href="/onboarding"><Pencil aria-hidden className="size-4" />{p.editAcademic}</ButtonLink>
          </div>
        </div>
        <dl className="grid grid-cols-3 border-t border-line">
          {[[p.stats.targets, state.targets.length], [p.stats.solved, state.solved.length], [p.stats.logged, hours(logged, lang)]].map(([label, value]) => (
            <div key={String(label)} className="px-5 py-4 text-center sm:px-8 sm:text-left">
              <dt className="text-sm text-soft">{label}</dt>
              <dd className="font-serif text-2xl font-semibold num">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      {percent < 100 && <p className="mt-3 text-sm text-soft">{p.completeHint}</p>}

      <form className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <section>
          <h2 className="mb-5">{p.sections.photo}</h2>
          <input ref={file} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label={p.photo} onChange={(e) => { void pickPhoto(e.target.files?.[0]); e.target.value = ""; }} />
          <div className="flex flex-wrap items-center gap-3">
            <Avatar name={profile.name} photo={draft.photo} color={draft.color} size={72} />
            <Button onClick={() => file.current?.click()}><Camera aria-hidden className="size-4" />{p.choose}</Button>
            {draft.photo && <Button tone="ghost" onClick={() => edit({ photo: null })}><Trash2 aria-hidden className="size-4" />{p.removePhoto}</Button>}
          </div>
          <p className="mt-2 text-sm text-soft">{p.photoHint}</p>
          <fieldset className="mt-6">
            <legend className="mb-1 font-medium">{p.color}</legend>
            <p className="mb-2 text-sm text-soft">{p.colorHint}</p>
            <div className="flex flex-wrap gap-2">
              {AVATAR_COLORS.map((c, i) => (
                <label key={c} className="relative">
                  <input type="radio" name="avatar-color" className="peer sr-only" checked={draft.color === i} onChange={() => edit({ color: i })} />
                  <span aria-hidden className="block size-10 cursor-pointer rounded-full ring-offset-2 ring-offset-paper transition peer-checked:ring-3 peer-checked:ring-ink peer-focus-visible:outline-2 peer-focus-visible:outline-course" style={{ background: c }} />
                  <span className="sr-only">{i + 1}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="space-y-6">
          <h2>{p.sections.about}</h2>
          <Field label={p.username} hint={p.usernameHint}>{(a) => (
            <div className="relative"><span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-soft">@</span>
              <input {...a} className="field pl-7" value={draft.username} maxLength={24} onChange={(e) => edit({ username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") })} />
            </div>
          )}</Field>
          <Field label={p.bio} hint={p.bioHint}>{(a) => (
            <div>
              <textarea {...a} rows={4} className="field resize-y" value={draft.bio} maxLength={300} onChange={(e) => edit({ bio: e.target.value })} />
              <p className="mt-1 text-right text-sm text-soft num">{draft.bio.length} / 300</p>
            </div>
          )}</Field>
          <Field label={p.city}>{(a) => <input {...a} className="field" value={draft.city} maxLength={80} onChange={(e) => edit({ city: e.target.value })} />}</Field>
          <fieldset>
            <legend className="mb-2 font-medium">{p.spoken}</legend>
            <div className="flex flex-wrap gap-1.5">
              {SPOKEN.map((l) => {
                const on = draft.spoken.includes(l);
                return (
                  <button key={l} type="button" aria-pressed={on} disabled={!on && draft.spoken.length >= 8} onClick={() => edit({ spoken: on ? draft.spoken.filter((x) => x !== l) : [...draft.spoken, l] })} className={clsx("min-h-9 rounded-full border px-3 text-sm disabled:opacity-40", on ? "border-course bg-course text-course-ink" : "border-line-strong hover:border-ink")}>
                    {t.spoken[l]}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <Field label={p.interests} hint={p.interestsHint}>{(a) => (
            <div>
              <div className="flex gap-2">
                <input {...a} className="field" value={interest} maxLength={30} onChange={(e) => setInterest(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addInterest(); } }} />
                <Button onClick={addInterest} disabled={draft.interests.length >= 10}><Plus aria-hidden className="size-4" /><span className="sr-only">{p.addInterest}</span></Button>
              </div>
              {draft.interests.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {draft.interests.map((x) => (
                    <li key={x} className="pop inline-flex items-center gap-1 rounded-full bg-wash py-1 pr-1 pl-3 text-sm">
                      {x}
                      <button type="button" onClick={() => edit({ interests: draft.interests.filter((y) => y !== x) })} className="grid size-6 place-items-center rounded-full hover:bg-line"><X aria-hidden className="size-3.5" /><span className="sr-only">{t.common.remove} {x}</span></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}</Field>
          <Field label={p.goal} hint={p.goalHint}>{(a) => <input {...a} className="field" value={draft.goal} maxLength={200} onChange={(e) => edit({ goal: e.target.value })} />}</Field>
        </section>

        <section>
          <h2 className="mb-5">{p.sections.links}</h2>
          <ul className="space-y-2">
            {draft.links.map((l, i) => (
              <li key={i} className="flex gap-2">
                <select aria-label={p.linkKind} className="field w-36 shrink-0" value={l.kind} onChange={(e) => edit({ links: draft.links.map((x, j) => (j === i ? { ...x, kind: e.target.value as (typeof LINK_KINDS)[number] } : x)) })}>
                  {LINK_KINDS.map((k) => <option key={k} value={k}>{t.linkKinds[k]}</option>)}
                </select>
                <input aria-label={p.linkUrl} type="url" inputMode="url" placeholder="https://" className="field" value={l.url} onChange={(e) => edit({ links: draft.links.map((x, j) => (j === i ? { ...x, url: e.target.value.trim() } : x)) })} />
                <button type="button" onClick={() => edit({ links: draft.links.filter((_, j) => j !== i) })} className="grid size-11 shrink-0 place-items-center rounded-lg text-soft hover:bg-wash hover:text-stop"><Trash2 aria-hidden className="size-4" /><span className="sr-only">{t.common.remove}</span></button>
              </li>
            ))}
          </ul>
          <Button className="mt-3" disabled={draft.links.length >= 5} onClick={() => edit({ links: [...draft.links, { kind: "telegram", url: "" }] })}><Plus aria-hidden className="size-4" />{p.linkAdd}</Button>
          <p className="mt-2 text-sm text-soft">{p.linkHint}</p>
        </section>

        <section>
          <h2 className="mb-5">{p.sections.privacy}</h2>
          <div className="rounded-xl bg-wash p-4">
            <p className="font-medium">{p.community}</p>
            <p className="mt-1 text-sm text-soft">{p.communityHint}</p>
            <ButtonLink href="/community" className="mt-3">{p.goCommunity}</ButtonLink>
          </div>
          <h3 className="mt-6">{p.backup}</h3>
          <p className="mt-1 mb-3 text-sm text-soft">{p.backupHint}</p>
          <div className="flex flex-wrap items-start gap-2">
            <BackupButtons name={profile.name} />
            <RestoreBackup />
          </div>
        </section>

        {(dirty || error) && (
          <div className="fixed inset-x-0 bottom-16 z-30 px-4 lg:bottom-6 lg:left-auto lg:right-[19.5rem] lg:w-auto">
            <div className="toast mx-auto flex max-w-xl flex-wrap items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.45)]">
              <p className={clsx("flex-1 text-sm", error ? "text-stop" : "text-soft")}>{error || p.unsaved}</p>
              <Button tone="ghost" onClick={() => { setDraft(state.about); setDirty(false); setError(""); }}>{t.common.cancel}</Button>
              <Button tone="primary" type="submit">{p.saveChanges}</Button>
            </div>
          </div>
        )}
      </form>

      <Achievements now={now} />
    </div>
  );
}

function Achievements({ now }: { now: string }) {
  const { t, lang } = useT();
  const p = t.profile;
  const { achievements, profile } = useAppState();
  const [title, setTitle] = useState("");
  const [year, setYear] = useState(Number(now.slice(0, 4)));
  const [level, setLevel] = useState<Achievement["level"]>("school");
  const [result, setResult] = useState<Achievement["result"]>("participant");
  const [subject, setSubject] = useState<SubjectId | "">(profile?.primarySubject ?? "");
  const medal = { gold: "text-[#b8860b]", silver: "text-[#8a8f98]", bronze: "text-[#a0522d]", honourable: "text-water", winner: "text-course", participant: "text-soft" } as const;

  const add = () => {
    if (!title.trim()) return;
    store.set((s) => ({ ...s, achievements: [{ id: newId(), title: title.trim().slice(0, 120), year, level, result, subject: subject || null }, ...s.achievements].slice(0, 50).sort((a, b) => b.year - a.year) }));
    setTitle("");
    toast(t.toast.saved);
    if (result === "gold" || result === "winner" || result === "silver" || result === "bronze") celebrate({ count: 120 });
  };

  return (
    <section className="mt-14 border-t border-line pt-10">
      <h2>{p.sections.achievements}</h2>
      <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          {achievements.length === 0 ? (
            <p className="text-soft">{p.achNone}</p>
          ) : (
            <ol className="relative space-y-4 border-l-2 border-course/30 pl-6">
              {achievements.map((a) => (
                <li key={a.id} className="enter relative">
                  <span aria-hidden className="absolute top-1.5 -left-[1.95rem] size-3.5 rounded-full border-[2.5px] border-course bg-paper" />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold"><Medal aria-hidden className={clsx("mr-1.5 inline size-4.5 align-[-3px]", medal[a.result])} />{a.title}</p>
                      <p className="text-sm text-soft">{[a.year, p.levels[a.level], p.results[a.result], a.subject && pick(getSubject(a.subject).name, lang)].filter(Boolean).join(" · ")}</p>
                    </div>
                    <button type="button" onClick={() => store.set((s) => ({ ...s, achievements: s.achievements.filter((x) => x.id !== a.id) }))} className="grid size-10 shrink-0 place-items-center rounded-lg text-soft hover:bg-wash hover:text-stop"><Trash2 aria-hidden className="size-4" /><span className="sr-only">{t.common.delete} {a.title}</span></button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
        <form className="space-y-4 rounded-xl bg-wash p-5" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <p className="font-medium">{p.achTitle}</p>
          <Field label={t.community.postTitle}>{(a) => <input {...a} className="field" value={title} maxLength={120} placeholder="IJSO 2026" onChange={(e) => setTitle(e.target.value)} />}</Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={p.achYear}>{(a) => <input {...a} className="field num" inputMode="numeric" value={year} onChange={(e) => setYear(Math.min(2100, Math.max(2000, Number(e.target.value.replace(/\D/g, "").slice(0, 4)) || 2000)))} />}</Field>
            <Field label={p.achSubject}>{(a) => (
              <select {...a} className="field" value={subject} onChange={(e) => setSubject(e.target.value as SubjectId | "")}>
                <option value="">—</option>
                {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{pick(s.short, lang)}</option>)}
              </select>
            )}</Field>
          </div>
          <Field label={p.achLevel}>{(a) => (
            <select {...a} className="field" value={level} onChange={(e) => setLevel(e.target.value as Achievement["level"])}>
              {(Object.keys(p.levels) as Achievement["level"][]).map((l) => <option key={l} value={l}>{p.levels[l]}</option>)}
            </select>
          )}</Field>
          <Field label={p.achResult}>{(a) => (
            <select {...a} className="field" value={result} onChange={(e) => setResult(e.target.value as Achievement["result"])}>
              {(Object.keys(p.results) as Achievement["result"][]).map((r) => <option key={r} value={r}>{p.results[r]}</option>)}
            </select>
          )}</Field>
          <Button tone="primary" type="submit" className="w-full"><Plus aria-hidden className="size-4" />{p.achAdd}</Button>
        </form>
      </div>
      <p className="mt-8"><Link href="/explore" className="link">{t.explore.forMe}</Link></p>
    </section>
  );
}
