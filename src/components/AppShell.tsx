"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { BookOpenCheck, Compass, GitCompareArrows, House, Menu, MessagesSquare, Monitor, Moon, PanelRightClose, PanelRightOpen, Sun, UserRound, X, CalendarRange } from "lucide-react";
import clsx from "clsx";
import { LANGS, LANG_INFO, type Lang } from "@/i18n/core";
import { setLang, useT } from "@/i18n/store";
import { store } from "@/lib/storage";
import { completeness } from "@/lib/profileScore";
import { dismiss, useToasts } from "@/lib/toast";
import { useAppState, useReady, useSaveFailed } from "@/lib/useAppState";
import { Avatar, Ring, Segmented } from "./ui";
import { Splash } from "./Splash";
import { SignupView } from "./views/SignupView";

type NavId = "home" | "explore" | "plan" | "compare" | "community" | "profile" | "audit";
const NAV: { id: NavId; href: string; Icon: typeof House; mobile: boolean }[] = [
  { id: "home", href: "/", Icon: House, mobile: true },
  { id: "explore", href: "/explore", Icon: Compass, mobile: true },
  { id: "plan", href: "/plan", Icon: CalendarRange, mobile: true },
  { id: "community", href: "/community", Icon: MessagesSquare, mobile: true },
  { id: "profile", href: "/profile", Icon: UserRound, mobile: true },
  { id: "compare", href: "/compare", Icon: GitCompareArrows, mobile: false },
  { id: "audit", href: "/audit", Icon: BookOpenCheck, mobile: false },
];

const SIDEBAR_KEY = "olympiad-compass:sidebar";

const isCurrent = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`) || (href === "/explore" && path.startsWith("/olympiad")) || (href === "/profile" && path.startsWith("/onboarding")));

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { t, lang } = useT();
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const state = useAppState();
  const ready = useReady();
  const saveFailed = useSaveFailed();

  useEffect(() => setDrawer(false), [path]);
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "1");
    } catch {
      /* default stays open */
    }
  }, []);
  // The page was pre-rendered in English. Show it once the chosen language is in place.
  useEffect(() => {
    document.documentElement.lang = lang;
    requestAnimationFrame(() => document.documentElement.classList.remove("lang-pending"));
  }, [lang]);
  useEffect(() => {
    if (!drawer) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [drawer]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0");
    } catch {
      /* lasts until the tab closes */
    }
  };

  const { demo, profile, compare } = state;
  const badge = (id: NavId) => (id === "compare" && compare.length > 0 ? compare.length : null);
  // First visit: register before the app opens. The page about checked facts stays open to everyone.
  const needsSignup = ready && !profile && !demo && path !== "/audit";
  useEffect(() => {
    if (ready && !needsSignup) document.documentElement.classList.remove("no-account");
  }, [ready, needsSignup]);

  return (
    <>
    <Splash />
    {needsSignup ? (
      <>
        <SignupView />
        <Toasts />
      </>
    ) : (
    <div className="min-h-dvh" data-shell>
      <a href="#main" className="sr-only z-[60] rounded bg-course px-4 py-2 text-course-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2">{t.app.skip}</a>

      {/* Phone and tablet: a slim top bar, tabs at the bottom, everything else in a drawer from the right. */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-line bg-paper/90 px-4 backdrop-blur-md lg:hidden print:hidden">
        <Link href="/" className="flex items-center gap-2 font-serif text-lg font-semibold whitespace-nowrap"><Logo className="size-7" />{t.app.name}</Link>
        <button type="button" className="ml-auto grid size-11 place-items-center rounded-lg hover:bg-wash" aria-expanded={drawer} aria-controls="drawer" onClick={() => setDrawer(true)}>
          <Menu aria-hidden className="size-5" />
          <span className="sr-only">{t.nav.menu}</span>
        </button>
      </header>

      <div className={clsx("lg:grid lg:transition-[grid-template-columns] lg:duration-300", collapsed ? "lg:grid-cols-[minmax(0,1fr)_5rem]" : "lg:grid-cols-[minmax(0,1fr)_17.5rem]")}>
        <div className="flex min-h-dvh min-w-0 flex-col">
          {ready && demo && profile && (
            <div className="bg-land text-[#0f1b2d] print:hidden">
              <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2 text-[0.9375rem]">
                <p>{t.shell.demoBanner(profile.name, profile.age)}</p>
                <button type="button" className="min-h-9 font-semibold underline underline-offset-3" onClick={() => store.closeDemo()}>
                  {store.own() ? t.shell.backToMine : t.shell.closeSample}
                </button>
              </div>
            </div>
          )}
          {saveFailed && (
            <p role="status" className="bg-stop-soft print:hidden">
              <span className="shell block py-2 text-[0.9375rem] text-stop">{t.app.saveFailed}</span>
            </p>
          )}
          <main id="main" key={path} className="page flex-1 pb-24 lg:pb-16 print:pb-0">{children}</main>
          <footer className="border-t border-line bg-wash pb-20 lg:pb-0 print:hidden">
            <div className="shell grid gap-4 py-8 text-[0.9375rem] text-soft md:grid-cols-[1fr_auto]">
              <p className="max-w-[70ch]">{t.app.disclaimer} {t.shell.footer}</p>
              <p><Link href="/audit" className="link">{t.shell.checked}</Link></p>
            </div>
          </footer>
        </div>

        <aside aria-label={t.shell.sidebar} className="sticky top-0 hidden h-dvh border-l border-line bg-wash lg:block print:hidden">
          <Sidebar collapsed={collapsed} onToggle={toggleCollapsed} path={path} badge={badge} />
        </aside>
      </div>

      <nav aria-label={t.nav.main} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden print:hidden">
        <ul className="grid grid-cols-5">
          {NAV.filter((n) => n.mobile).map((n) => {
            const on = isCurrent(path, n.href);
            return (
              <li key={n.id}>
                <Link href={n.href} aria-current={on ? "page" : undefined} className={clsx("flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-medium", on ? "text-course" : "text-soft")}>
                  <span className={clsx("grid h-7 w-12 place-items-center rounded-full transition-colors", on && "bg-course-soft")}><n.Icon aria-hidden className="size-5" /></span>
                  <span className="max-w-full truncate px-1">{t.nav[n.id]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" id="drawer" role="dialog" aria-modal="true" aria-label={t.nav.menu}>
          <button type="button" aria-label={t.nav.closeMenu} className="fade-in absolute inset-0 bg-[#0f1b2d]/40" onClick={() => setDrawer(false)} />
          <div className="slide-in-right absolute inset-y-0 right-0 flex w-[min(20rem,88vw)] flex-col border-l border-line bg-wash">
            <div className="flex h-14 items-center justify-end px-2">
              <button type="button" autoFocus className="grid size-11 place-items-center rounded-lg hover:bg-paper" onClick={() => setDrawer(false)}>
                <X aria-hidden className="size-5" />
                <span className="sr-only">{t.nav.closeMenu}</span>
              </button>
            </div>
            <Sidebar collapsed={false} path={path} badge={badge} inDrawer />
          </div>
        </div>
      )}

      <Toasts />
    </div>
    )}
    </>
  );
}

function Sidebar({ collapsed, onToggle, path, badge, inDrawer = false }: { collapsed: boolean; onToggle?: () => void; path: string; badge: (id: NavId) => number | null; inDrawer?: boolean }) {
  const { t } = useT();
  const { profile, about } = useAppState();
  const ready = useReady();
  const listRef = useRef<HTMLUListElement>(null);
  const [mark, setMark] = useState<number | null>(null);
  const active = NAV.findIndex((n) => isCurrent(path, n.href));

  // The purple control mark slides along the course line to the current page.
  useLayoutEffect(() => {
    const item = listRef.current?.children[active] as HTMLElement | undefined;
    setMark(item ? item.offsetTop + item.offsetHeight / 2 : null);
  }, [active, collapsed]);

  const percent = completeness(profile, about);
  const name = profile?.name ?? "";

  return (
    <div className="flex h-full flex-col overflow-y-auto overscroll-contain px-3 pb-4">
      {!inDrawer && (
        <div className={clsx("flex h-16 shrink-0 items-center gap-2", collapsed ? "justify-center" : "justify-between pl-2")}>
          {!collapsed && <Link href="/" className="flex items-center gap-2.5 font-serif text-lg leading-tight font-semibold"><Logo className="size-8" follow />{t.app.name}</Link>}
          <button type="button" onClick={onToggle} className="grid size-10 place-items-center rounded-lg text-soft hover:bg-paper hover:text-ink" title={collapsed ? t.nav.expand : t.nav.collapse}>
            {collapsed ? <PanelRightOpen aria-hidden className="size-5" /> : <PanelRightClose aria-hidden className="size-5" />}
            <span className="sr-only">{collapsed ? t.nav.expand : t.nav.collapse}</span>
          </button>
        </div>
      )}

      <Link href={profile ? "/profile" : "/onboarding"} className={clsx("group mt-1 flex items-center gap-3 rounded-xl border border-line bg-paper transition-colors hover:border-line-strong", collapsed ? "justify-center p-1.5" : "p-2.5")}>
        {ready && profile ? (
          <span className="relative">
            <Ring value={percent} size={collapsed ? 44 : 48} stroke={3} label={t.nav.complete(percent)}>{""}</Ring>
            <span className="absolute inset-[5px]"><Avatar name={name} photo={about.photo} color={about.color} size={collapsed ? 34 : 38} /></span>
          </span>
        ) : (
          <span className="grid size-11 place-items-center rounded-full bg-course-soft text-course"><UserRound aria-hidden className="size-5" /></span>
        )}
        {!collapsed && (
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-semibold">{ready && profile ? name : t.nav.signedOut}</span>
            <span className="block text-sm leading-snug text-soft">{ready && profile ? t.nav.complete(percent) : t.nav.setUp}</span>
          </span>
        )}
      </Link>

      <nav aria-label={t.nav.main} className="relative mt-5">
        {/* The course line and its sliding control mark. */}
        <span aria-hidden className={clsx("absolute top-3 bottom-3 w-0.5 rounded bg-course/25", collapsed ? "left-1" : "left-[1.05rem]")} />
        {mark !== null && (
          <span aria-hidden className={clsx("nav-mark absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-course bg-paper", collapsed ? "left-[0.3125rem]" : "left-[1.125rem]")} style={{ top: mark }} />
        )}
        <ul ref={listRef} className="space-y-0.5">
          {NAV.map((n) => {
            const on = isCurrent(path, n.href);
            const count = badge(n.id);
            return (
              <li key={n.id}>
                <Link
                  href={n.href}
                  aria-current={on ? "page" : undefined}
                  title={collapsed ? t.nav[n.id] : undefined}
                  className={clsx("flex min-h-11 items-center gap-3 rounded-lg transition-colors", collapsed ? "justify-center pl-2" : "pr-3 pl-9", on ? "bg-paper font-semibold text-course shadow-[0_1px_2px_rgb(0_0_0/0.06)]" : "text-soft hover:bg-paper/70 hover:text-ink")}
                >
                  <n.Icon aria-hidden className="size-[1.15rem] shrink-0" />
                  <span className={clsx(collapsed ? "sr-only" : "flex-1 truncate")}>{t.nav[n.id]}</span>
                  {count !== null && <span className={clsx("num grid min-w-5 place-items-center rounded-full bg-course px-1.5 text-xs leading-5 text-course-ink", collapsed && "absolute translate-x-3 -translate-y-3")}>{count}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        <LanguageSwitch compact={collapsed} />
        <ThemeSwitch compact={collapsed} />
      </div>
    </div>
  );
}

export function LanguageSwitch({ compact = false, bare = false }: { compact?: boolean; bare?: boolean }) {
  const { t, lang } = useT();
  if (compact)
    return (
      <div className="flex flex-col items-center gap-1" role="group" aria-label={t.nav.language}>
        {LANGS.map((l) => (
          <button key={l} type="button" aria-pressed={l === lang} onClick={() => setLang(l)} className={clsx("grid size-10 place-items-center rounded-lg text-xs font-bold uppercase", l === lang ? "bg-paper text-course" : "text-soft hover:bg-paper")} title={LANG_INFO[l].native}>
            {l}
          </button>
        ))}
      </div>
    );
  return (
    <div>
      {!bare && <p className="mb-1.5 px-1 text-sm text-soft">{t.nav.language}</p>}
      <Segmented<Lang> label={t.nav.language} value={lang} onChange={setLang} size="sm" options={LANGS.map((l) => ({ value: l, label: LANG_INFO[l].short, title: LANG_INFO[l].native }))} />
    </div>
  );
}

type ThemeChoice = "light" | "dark" | "system";
const THEME_KEY = "olympiad-compass:theme";

function applyTheme(choice: ThemeChoice) {
  const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export function ThemeSwitch({ compact = false, bare = false }: { compact?: boolean; bare?: boolean }) {
  const { t } = useT();
  const [choice, setChoice] = useState<ThemeChoice>("system");
  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") setChoice(saved);
    } catch {
      /* stays on auto */
    }
  }, []);
  useEffect(() => {
    if (choice !== "system") return;
    const media = matchMedia("(prefers-color-scheme: dark)");
    const follow = () => applyTheme("system");
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, [choice]);

  const pick = (next: ThemeChoice) => {
    setChoice(next);
    const swap = () => applyTheme(next);
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) doc.startViewTransition(swap);
    else swap();
    try {
      if (next === "system") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {
      /* lasts until the tab closes */
    }
  };

  const options = [
    { value: "light" as const, label: <Sun aria-hidden className="size-4" />, title: t.nav.light },
    { value: "dark" as const, label: <Moon aria-hidden className="size-4" />, title: t.nav.dark },
    { value: "system" as const, label: <Monitor aria-hidden className="size-4" />, title: t.nav.system },
  ];
  if (compact) {
    const next: ThemeChoice = choice === "light" ? "dark" : choice === "dark" ? "system" : "light";
    const current = options.find((o) => o.value === choice)!;
    return (
      <button type="button" onClick={() => pick(next)} className="mx-auto grid size-10 place-items-center rounded-lg text-soft hover:bg-paper hover:text-ink" title={`${t.nav.theme}: ${current.title}`}>
        {current.label}
        <span className="sr-only">{t.nav.theme}: {current.title}</span>
      </button>
    );
  }
  return (
    <div>
      {!bare && <p className="mb-1.5 px-1 text-sm text-soft">{t.nav.theme}</p>}
      <Segmented<ThemeChoice> label={t.nav.theme} value={choice} onChange={pick} size="sm" options={options.map((o) => ({ ...o, label: <>{o.label}<span className="sr-only">{o.title}</span></> }))} />
    </div>
  );
}

function Toasts() {
  const toasts = useToasts();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[70] flex flex-col items-center gap-2 px-4 lg:right-[19rem] lg:bottom-6 lg:left-auto lg:items-end">
      {toasts.map((t) => (
        <button key={t.id} type="button" onClick={() => dismiss(t.id)} className={clsx("toast pointer-events-auto max-w-sm rounded-xl px-4 py-3 text-left text-[0.9375rem] font-medium shadow-[0_12px_30px_-12px_rgb(0_0_0/0.45)]", t.tone === "ok" ? "bg-ink text-paper" : "bg-stop text-paper")}>
          {t.text}
        </button>
      ))}
    </div>
  );
}

/** The compass mark. With "follow", its needle turns towards the mouse pointer. */
export function Logo({ className, follow = false }: { className?: string; follow?: boolean }) {
  const needle = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!follow || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = needle.current;
        if (!el) return;
        const r = el.ownerSVGElement!.getBoundingClientRect();
        const angle = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI + 90;
        el.classList.add("following");
        el.style.setProperty("--needle", `${angle.toFixed(1)}deg`);
      });
    };
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
    };
  }, [follow]);
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={clsx("shrink-0", className)}>
      <circle cx="16" cy="16" r="15" fill="#1d4ed8" />
      <circle cx="16" cy="16" r="12" fill="none" stroke="white" strokeOpacity="0.35" strokeWidth="0.8" strokeDasharray="1.2 2.4" />
      <g ref={needle} className="logo-needle">
        <path d="M16 4.5 19.2 16H12.8Z" className="fill-gold" />
        <path d="M16 27.5 19.2 16H12.8Z" fill="white" />
      </g>
      <circle cx="16" cy="16" r="1.7" fill="#0b1f4d" />
    </svg>
  );
}
