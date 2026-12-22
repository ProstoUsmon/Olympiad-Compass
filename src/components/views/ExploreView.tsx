"use client";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { Compass, LayoutGrid, Search } from "lucide-react";
import clsx from "clsx";
import { OLYMPIADS } from "@/data/olympiads";
import { SUBJECTS, getSubject } from "@/data/subjects";
import { formatMonths, monthTitle } from "@/i18n/format";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { nextFinal, upcomingEditions } from "@/lib/calendar";
import { BUCKET_ORDER } from "@/lib/labels";
import { groupMatches, matchAll } from "@/lib/matchingEngine";
import { useAppState, useReady, useToday } from "@/lib/useAppState";
import type { Olympiad, SubjectId } from "@/lib/types";
import { DemoProfilesBar } from "../DemoProfilesBar";
import { EXPLORE_KEY as KEY } from "@/lib/exploreState";
import { MatchCard, OlympiadTile } from "../OlympiadCard";
import { SubjectIcon } from "../SubjectIcon";
import { Button, ButtonLink, Empty, PageHead } from "../ui";

type View = "all" | "mine";
interface Filters {
  q: string;
  subjects: SubjectId[];
}
const EMPTY: Filters = { q: "", subjects: [] };

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

const ALL_YEAR = "9999-12";
/** The date an olympiad is sorted by: its next final, or the end of the list when it runs all year. */
function whenKey(o: Olympiad, now: string): string {
  const all = upcomingEditions(o, now).length === 0 && o.calendar.windows.filter((w) => w.kind === "final").every((w) => w.startMonth === 1 && w.endMonth === 12);
  return all ? `${ALL_YEAR}-31` : nextFinal(o, now).start;
}

/** Animate a state change with the View Transitions API where the browser has it. */
function transition(update: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) doc.startViewTransition(() => flushSync(update));
  else update();
}

export function ExploreView() {
  const { t, lang } = useT();
  const ready = useReady();
  const { profile: stored } = useAppState();
  const profile = ready ? stored : null;
  const now = useToday();
  const [view, setView] = useState<View>("all");
  const [scanning, setScanning] = useState(false);
  const [f, setF] = useState<Filters>(EMPTY);
  const query = useDeferredValue(f.q.trim().toLowerCase());

  // Come back to the same view and filters after opening an olympiad.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as { view: View; f: Filters } | null;
      if (saved) {
        setView(saved.view === "mine" ? "mine" : "all");
        setF({ q: saved.f?.q ?? "", subjects: saved.f?.subjects ?? [] });
      }
    } catch {
      /* start fresh */
    }
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ view, f }));
    } catch {
      /* not kept */
    }
  }, [view, f]);

  const set = (change: Partial<Filters>) => transition(() => setF((x) => ({ ...x, ...change })));

  const findMine = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return transition(() => setView("mine"));
    setScanning(true);
    setTimeout(() => {
      transition(() => setView("mine"));
      setScanning(false);
    }, 900);
  };
  const flip = () => (view === "all" ? findMine() : transition(() => setView("all")));

  const matches = useMemo(() => (profile ? matchAll(profile, now, OLYMPIADS, lang) : []), [profile, now, lang]);
  const groups = groupMatches(matches);

  const text = (o: Olympiad) => [o.shortName, o.name.en, o.name.ru, o.name.uz, o.summary[lang], ...o.subjects.map((s) => pick(getSubject(s).name, lang)), ...o.calendar.editions.map((e) => pick(e.place, lang))].join(" ").toLowerCase();
  // Soonest first, under a heading for each month. Contests that run all year come last.
  const months = useMemo(() => {
    const groups = new Map<string, Olympiad[]>();
    OLYMPIADS.filter((o) => (!query || text(o).includes(query)) && (f.subjects.length === 0 || o.subjects.some((s) => f.subjects.includes(s))))
      .map((o) => ({ o, at: whenKey(o, now) }))
      .sort((a, b) => a.at.localeCompare(b.at) || a.o.shortName.localeCompare(b.o.shortName))
      .forEach(({ o, at }) => groups.set(at.slice(0, 7), [...(groups.get(at.slice(0, 7)) ?? []), o]));
    return [...groups];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, f.subjects, now, lang]);
  const total = months.reduce((n, [, list]) => n + list.length, 0);
  const subjectsCount = SUBJECTS.length;

  return (
    <div className="shell">
      <PageHead title={t.explore.title}>
        <p>{t.explore.count(OLYMPIADS.length, subjectsCount)}</p>
      </PageHead>

      <ModeSwitch view={view} onFlip={flip} scanning={scanning} />

      <div className="relative mt-8">
        {scanning && <Radar label={t.explore.scanning} />}

        {view === "mine" && !scanning && (
          ready && !profile ? (
            <div className="enter space-y-8">
              <Empty title={t.explore.needProfile} action={<ButtonLink href="/onboarding" tone="primary">{t.explore.build}</ButtonLink>}>
                <p>{t.explore.needProfileBody}</p>
              </Empty>
              <DemoProfilesBar onOpen={() => transition(() => setView("mine"))} />
            </div>
          ) : profile ? (
            <div>
              <div className="enter mb-6 flex flex-wrap items-end justify-between gap-4 rounded-xl bg-wash px-5 py-4">
                <div>
                  <p className="font-serif text-xl font-semibold">{t.explore.matchedFor(profile.name)}</p>
                  <p className="text-soft">{t.explore.summary(groups.eligible_now.length, groups.feeders.length, groups.stretch.length + groups.flagship.length)}</p>
                  <p className="mt-1 text-sm text-soft">{t.explore.otherSubjects}</p>
                </div>
                <ButtonLink href="/onboarding" tone="outline">{t.explore.editProfile}</ButtonLink>
              </div>
              <nav aria-label={t.explore.buckets} className="scroll-x mb-4 flex gap-2 pb-1">
                {BUCKET_ORDER.filter((b) => groups[b].length > 0).map((b) => (
                  <a key={b} href={`#bucket-${b}`} className="shrink-0 rounded-full border border-line px-3 py-1.5 text-sm hover:border-course hover:text-course">
                    {t.buckets[b].title} <span className="num text-soft">{groups[b].length}</span>
                  </a>
                ))}
              </nav>
              {BUCKET_ORDER.map((b) => (
                <section key={b} id={`bucket-${b}`} aria-labelledby={`h-${b}`} className="mb-12">
                  <h2 id={`h-${b}`}>{t.buckets[b].title} <span className="num text-soft">{groups[b].length}</span></h2>
                  <p className="mt-1 mb-2 max-w-[62ch] text-soft">{t.buckets[b].hint}</p>
                  {groups[b].length === 0 ? <p className="border-t border-line py-5 text-soft">{t.buckets[b].empty}</p> : groups[b].map((m, i) => <MatchCard key={m.olympiad.slug} match={m} index={i} showPartners={b === "flagship"} />)}
                </section>
              ))}
            </div>
          ) : null
        )}

        {view === "all" && !scanning && (
          <div>
            <label className="relative mb-4 block max-w-xl">
              <span className="sr-only">{t.explore.search}</span>
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-soft" />
              <input type="search" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder={t.explore.search} className="field pl-9" />
            </label>
            <div role="group" aria-label={t.explore.subjects} className="-mx-1 flex flex-wrap gap-1.5 px-1 pb-2">
              <SubjectChip on={f.subjects.length === 0} onClick={() => set({ subjects: [] })}>{t.explore.allSubjects}</SubjectChip>
              {SUBJECTS.map((s) => (
                <SubjectChip key={s.id} on={f.subjects.includes(s.id)} onClick={() => set({ subjects: toggle(f.subjects, s.id) })} hue={s.hue}>
                  <SubjectIcon id={s.id} className="size-4" />{pick(s.short, lang)}
                </SubjectChip>
              ))}
            </div>
            <p aria-live="polite" className="mt-3 font-medium num">{t.explore.results(total)}. <span className="font-normal text-soft">{t.explore.byDate}</span></p>
            {total === 0 && (
              <div className="mt-6">
                <Empty title={t.explore.none} action={<Button tone="outline" onClick={() => transition(() => setF(EMPTY))}>{t.explore.clear}</Button>}>
                  <p>{t.explore.noneBody}</p>
                </Empty>
              </div>
            )}
            {months.map(([key, list]) => (
              <section key={key} aria-labelledby={`m-${key}`} className="mt-10">
                <h2 id={`m-${key}`} className="mb-4 text-2xl">{key === ALL_YEAR ? formatMonths(1, 12, lang) : `${monthTitle(Number(key.slice(5)), lang)} ${key.slice(0, 4)}`}</h2>
                <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                  {list.map((o, i) => <OlympiadTile key={o.slug} o={o} index={i} score={profile ? matches.find((m) => m.olympiad.slug === o.slug)?.score : undefined} />)}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** The one big switch: find olympiads for me, or show them all. */
function ModeSwitch({ view, onFlip, scanning }: { view: View; onFlip: () => void; scanning: boolean }) {
  const { t } = useT();
  const mine = view === "mine";
  return (
    <button
      type="button"
      onClick={onFlip}
      disabled={scanning}
      aria-pressed={mine}
      className={clsx(
        "group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border px-5 py-4 text-left transition-[background-color,border-color,box-shadow] duration-300 sm:w-auto sm:min-w-[26rem]",
        mine ? "border-line-strong bg-paper hover:bg-wash" : "border-course bg-course text-course-ink shadow-[0_14px_30px_-16px_var(--course)] hover:brightness-110",
      )}
    >
      <span className={clsx("relative grid size-12 shrink-0 place-items-center rounded-full", mine ? "bg-wash text-ink" : "bg-course-ink/15")}>
        {mine ? <LayoutGrid aria-hidden className="size-6" /> : <Compass aria-hidden className={clsx("size-7 transition-transform duration-700 group-hover:rotate-[200deg]", scanning && "animate-spin")} />}
        {!mine && <span aria-hidden className="ping absolute inset-0 rounded-full border-2 border-course-ink/50 [animation-iteration-count:infinite] [animation-duration:2.2s]" />}
      </span>
      <span>
        <span className="block text-lg leading-tight font-semibold">{mine ? t.explore.showAll : t.explore.forMe}</span>
        <span className={clsx("block text-sm", mine ? "text-soft" : "opacity-85")}>{mine ? t.explore.showAllHint : t.explore.forMeHint}</span>
      </span>
    </button>
  );
}

/** A compass-rose radar sweep while the matches are worked out. */
function Radar({ label }: { label: string }) {
  return (
    <div role="status" className="grid place-items-center py-16">
      <div className="relative size-48">
        <svg viewBox="0 0 200 200" className="absolute inset-0" aria-hidden>
          {[96, 70, 44].map((r) => <circle key={r} cx="100" cy="100" r={r} className="fill-none stroke-contour" strokeWidth="1.2" />)}
          <path d="M100 4V196M4 100H196" className="stroke-line-strong" strokeWidth="1" />
        </svg>
        <div className="sweep absolute inset-0 rounded-full [background:conic-gradient(from_0deg,var(--course)_0deg,transparent_70deg,transparent_360deg)] opacity-60" />
        {[[62, 54], [136, 70], [118, 140], [70, 128]].map(([x, y], i) => (
          <span key={i} className="ping absolute size-3 rounded-full bg-course" style={{ left: x, top: y, animationDelay: `${200 + i * 160}ms` }} />
        ))}
      </div>
      <p className="mt-6 font-medium">{label}</p>
    </div>
  );
}

function SubjectChip({ on, onClick, children, hue }: { on: boolean; onClick: () => void; children: React.ReactNode; hue?: number }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      style={hue !== undefined ? { ["--hue" as string]: hue } : undefined}
      className={clsx("inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[0.9375rem] whitespace-nowrap transition-colors", on ? (hue !== undefined ? "logo-emblem logo-text border-transparent font-semibold" : "border-ink bg-ink text-paper") : "border-line hover:border-line-strong")}
    >
      {children}
    </button>
  );
}
