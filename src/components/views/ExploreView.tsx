"use client";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { Compass, LayoutGrid, Search, SlidersHorizontal, X } from "lucide-react";
import clsx from "clsx";
import { OLYMPIADS } from "@/data/olympiads";
import { SUBJECTS, getSubject } from "@/data/subjects";
import { countryName } from "@/data/countries";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { nextFinal } from "@/lib/calendar";
import { BUCKET_ORDER, CATEGORY_ORDER } from "@/lib/labels";
import { groupMatches, matchAll, regionState } from "@/lib/matchingEngine";
import { useAppState, useReady, useToday } from "@/lib/useAppState";
import type { Category, Mode, Olympiad, SubjectId } from "@/lib/types";
import { DemoProfilesBar } from "../DemoProfilesBar";
import { EXPLORE_KEY as KEY } from "@/lib/exploreState";
import { MatchCard, OlympiadTile } from "../OlympiadCard";
import { SubjectIcon } from "../SubjectIcon";
import { Button, ButtonLink, Empty, PageHead, Segmented } from "../ui";

type View = "all" | "mine";
type Sort = "prestige" | "date" | "name";
type Reach = "global" | "regional" | "country";
type Fmt = "individual" | "team";
type Reg = Olympiad["registersWith"];

interface Filters {
  q: string;
  subjects: SubjectId[];
  categories: Category[];
  reach: Reach[];
  age: number | null;
  format: Fmt[];
  modes: Mode[];
  registers: Reg[];
  verified: boolean;
  myCountry: boolean;
  sort: Sort;
}
const EMPTY: Filters = { q: "", subjects: [], categories: [], reach: [], age: null, format: [], modes: [], registers: [], verified: false, myCountry: false, sort: "prestige" };

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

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
  const [panel, setPanel] = useState(false);
  const query = useDeferredValue(f.q.trim().toLowerCase());

  // Come back to the same view and filters after opening an olympiad.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as { view: View; f: Filters } | null;
      if (saved) {
        setView(saved.view === "mine" ? "mine" : "all");
        setF({ ...EMPTY, ...(saved.f ?? {}) });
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
  const shown = useMemo(() => {
    const keep = (o: Olympiad) =>
      (!query || text(o).includes(query)) &&
      (f.subjects.length === 0 || o.subjects.some((s) => f.subjects.includes(s))) &&
      (f.categories.length === 0 || f.categories.includes(o.category)) &&
      (f.reach.length === 0 || f.reach.includes(o.access.scope)) &&
      (f.age === null || ((o.eligibility.ageMin ?? 0) <= f.age && f.age <= (o.eligibility.ageMax ?? 99))) &&
      (f.format.length === 0 || f.format.some((x) => (x === "individual" ? o.team.kind !== "team" : o.team.kind !== "individual"))) &&
      (f.modes.length === 0 || f.modes.includes(o.mode) || (o.mode === "hybrid" && f.modes.length > 0)) &&
      (f.registers.length === 0 || f.registers.includes(o.registersWith)) &&
      (!f.verified || o.verification.status === "verified") &&
      (!f.myCountry || !profile || regionState(profile.country, o) !== "no");
    const list = OLYMPIADS.filter(keep);
    const name = (o: Olympiad) => o.shortName.toLowerCase();
    if (f.sort === "name") return list.sort((a, b) => name(a).localeCompare(name(b)));
    if (f.sort === "date") return list.sort((a, b) => nextFinal(a, now).start.localeCompare(nextFinal(b, now).start) || name(a).localeCompare(name(b)));
    return list.sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) || SUBJECTS.findIndex((s) => s.id === a.primarySubject) - SUBJECTS.findIndex((s) => s.id === b.primarySubject) || name(a).localeCompare(name(b)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, f, profile, now, lang]);

  const active = f.subjects.length + f.categories.length + f.reach.length + f.format.length + f.modes.length + f.registers.length + (f.age !== null ? 1 : 0) + (f.verified ? 1 : 0) + (f.myCountry ? 1 : 0) + (f.q ? 1 : 0);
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
          <div className="grid gap-8 xl:grid-cols-[16rem_minmax(0,1fr)]">
            <div className="xl:sticky xl:top-6 xl:self-start">
              <label className="relative block">
                <span className="sr-only">{t.explore.search}</span>
                <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-soft" />
                <input type="search" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder={t.explore.search} className="field pl-9" />
              </label>
              <Button tone="outline" className="mt-3 w-full xl:hidden" aria-expanded={panel} aria-controls="filters" onClick={() => setPanel(!panel)}>
                <SlidersHorizontal aria-hidden className="size-4" />
                {panel ? t.explore.hideFilters : t.explore.showFilters}
                {active > 0 && <span className="num rounded-full bg-course px-1.5 text-xs text-course-ink">{active}</span>}
              </Button>
              <div id="filters" className={clsx("mt-4 space-y-5", !panel && "max-xl:hidden")}>
                <FilterGroup legend={t.explore.level}>
                  {CATEGORY_ORDER.map((c) => <Chip key={c} on={f.categories.includes(c)} onClick={() => set({ categories: toggle(f.categories, c) })} hint={t.categories[c].hint}>{t.categories[c].short}</Chip>)}
                </FilterGroup>
                <FilterGroup legend={t.explore.reach}>
                  {(["global", "regional", "country"] as const).map((r) => <Chip key={r} on={f.reach.includes(r)} onClick={() => set({ reach: toggle(f.reach, r) })}>{t.scopes[r]}</Chip>)}
                </FilterGroup>
                <div>
                  <div className="mb-2 flex items-baseline justify-between">
                    <label htmlFor="age" className="text-sm font-medium">{t.explore.ageAt}</label>
                    <span className="num text-sm text-soft">{f.age === null ? t.explore.anyAge : t.common.ageN(f.age)}</span>
                  </div>
                  <input id="age" type="range" min={9} max={20} value={f.age ?? 9} onChange={(e) => setF({ ...f, age: Number(e.target.value) === 9 ? null : Number(e.target.value) })} className="w-full accent-(--course)" aria-valuetext={f.age === null ? t.explore.anyAge : t.common.ageN(f.age)} />
                </div>
                <FilterGroup legend={t.explore.format}>
                  <Chip on={f.format.includes("individual")} onClick={() => set({ format: toggle(f.format, "individual" as Fmt) })}>{t.explore.individual}</Chip>
                  <Chip on={f.format.includes("team")} onClick={() => set({ format: toggle(f.format, "team" as Fmt) })}>{t.explore.team}</Chip>
                </FilterGroup>
                <FilterGroup legend={t.explore.mode}>
                  {(["in_person", "online"] as const).map((m) => <Chip key={m} on={f.modes.includes(m)} onClick={() => set({ modes: toggle(f.modes, m) })}>{t.modes[m]}</Chip>)}
                </FilterGroup>
                <FilterGroup legend={t.explore.registers}>
                  {(["student", "school", "national_body"] as const).map((r) => <Chip key={r} on={f.registers.includes(r)} onClick={() => set({ registers: toggle(f.registers, r) })}>{t.registers[r]}</Chip>)}
                </FilterGroup>
                <div className="space-y-1">
                  <Switch on={f.verified} onChange={() => set({ verified: !f.verified })}>{t.explore.verifiedOnly}</Switch>
                  {profile && <Switch on={f.myCountry} onChange={() => set({ myCountry: !f.myCountry })}>{t.explore.openIn(countryName(profile.country, lang))}</Switch>}
                </div>
                {active > 0 && <Button tone="quiet" className="-ml-4" onClick={() => transition(() => setF({ ...EMPTY, sort: f.sort }))}><X aria-hidden className="size-4" />{t.explore.clear}</Button>}
              </div>
            </div>

            <div>
              <div role="group" aria-label={t.explore.subjects} className="scroll-x -mx-1 flex gap-1.5 px-1 pb-2">
                <SubjectChip on={f.subjects.length === 0} onClick={() => set({ subjects: [] })}>{t.explore.allSubjects}</SubjectChip>
                {SUBJECTS.map((s) => (
                  <SubjectChip key={s.id} on={f.subjects.includes(s.id)} onClick={() => set({ subjects: toggle(f.subjects, s.id) })} hue={s.hue}>
                    <SubjectIcon id={s.id} className="size-4" />{pick(s.short, lang)}
                  </SubjectChip>
                ))}
              </div>
              <div className="mt-3 mb-4 flex flex-wrap items-center justify-between gap-3">
                <p aria-live="polite" className="font-medium num">{t.explore.results(shown.length)}</p>
                <Segmented<Sort> label={t.explore.sort} value={f.sort} onChange={(sort) => set({ sort })} size="sm" options={(["prestige", "date", "name"] as const).map((s) => ({ value: s, label: t.explore.sorts[s] }))} />
              </div>
              {shown.length === 0 ? (
                <Empty title={t.explore.none} action={<Button tone="outline" onClick={() => transition(() => setF({ ...EMPTY, sort: f.sort }))}>{t.explore.clear}</Button>}>
                  <p>{t.explore.noneBody}</p>
                </Empty>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                  {shown.map((o, i) => <OlympiadTile key={o.slug} o={o} index={i} score={profile ? matches.find((m) => m.olympiad.slug === o.slug)?.score : undefined} />)}
                </div>
              )}
            </div>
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

function FilterGroup({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  );
}

function Chip({ on, onClick, children, hint }: { on: boolean; onClick: () => void; children: React.ReactNode; hint?: string }) {
  return (
    <button type="button" aria-pressed={on} title={hint} onClick={onClick} className={clsx("min-h-9 rounded-full border px-3 text-sm transition-colors", on ? "border-course bg-course text-course-ink" : "border-line-strong hover:border-ink")}>
      {children}
    </button>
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

function Switch({ on, onChange, children }: { on: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className="flex min-h-10 items-center justify-between gap-3 text-sm">
      <span>{children}</span>
      <input type="checkbox" role="switch" checked={on} onChange={onChange} className="peer sr-only" />
      <span aria-hidden className="relative h-6 w-10 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-course peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-course after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-paper after:shadow after:transition-transform peer-checked:after:translate-x-4" />
    </label>
  );
}
