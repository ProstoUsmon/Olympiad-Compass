"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Compass, CircleHelp, House, Menu, Monitor, Moon, PanelRightClose, PanelRightOpen, Sun, UserRound, X, CalendarRange } from "lucide-react";
import clsx from "clsx";
import { LANGS, LANG_INFO, type Lang } from "@/i18n/core";
import { setLang, useT } from "@/i18n/store";
import { starPoints, toPath } from "@/lib/girih";
import { store } from "@/lib/storage";
import { completeness } from "@/lib/profileScore";
import { dismiss, useToasts } from "@/lib/toast";
import { useAppState, useReady, useSaveFailed } from "@/lib/useAppState";
import { Avatar, Ring, Segmented } from "./ui";
import { Splash } from "./Splash";
import { Tour, startTour } from "./Tour";
import { SignupView } from "./views/SignupView";

type NavId = "home" | "explore" | "plan" | "profile";
const NAV: { id: NavId; href: string; Icon: typeof House; mobile: boolean }[] = [
  { id: "home", href: "/", Icon: House, mobile: true },
  { id: "explore", href: "/explore", Icon: Compass, mobile: true },
  { id: "plan", href: "/plan", Icon: CalendarRange, mobile: true },
  { id: "profile", href: "/profile", Icon: UserRound, mobile: true },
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

  const { demo, profile } = state;
  // First visit: register before the app opens. The page about checked facts stays open to everyone.
  const needsSignup = ready && !profile && !demo;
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
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 glaze-deep px-4 lg:hidden print:hidden">
        <Link href="/" className="flex items-center gap-2 font-serif text-2xl font-extrabold whitespace-nowrap"><Logo className="size-7" />{t.app.name}</Link>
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
          <main id="main" key={path} className="page overflow-x-clip flex-1 pb-24 lg:pb-16 print:pb-0">{children}</main>
          <footer className="border-t border-line bg-wash pb-20 lg:pb-0 print:hidden">
            <div className="shell grid gap-4 py-8 text-[0.9375rem] text-soft">
              <p className="max-w-[70ch]">{t.app.disclaimer} {t.shell.footer}</p>
            </div>
          </footer>
        </div>

        <aside aria-label={t.shell.sidebar} className="sticky top-0 glaze-deep hidden h-dvh lg:block print:hidden">
          <Sidebar collapsed={collapsed} onToggle={toggleCollapsed} path={path} />
        </aside>
      </div>

      <nav aria-label={t.nav.main} data-tour="menu" className="glaze-deep fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
        <ul className="grid grid-cols-4">
          {NAV.filter((n) => n.mobile).map((n) => {
            const on = isCurrent(path, n.href);
            return (
              <li key={n.id}>
                <Link href={n.href} aria-current={on ? "page" : undefined} className={clsx("flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-medium", on ? "bg-white text-[#0b1550]" : "text-soft")}>
                  <span className="grid h-6 place-items-center"><n.Icon aria-hidden className="size-5" /></span>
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
          <div className="slide-in-right absolute inset-y-0 right-0 glaze-deep flex w-[min(20rem,88vw)] flex-col">
            <div className="flex h-14 items-center justify-end px-2">
              <button type="button" autoFocus className="grid size-11 place-items-center rounded-lg hover:bg-wash" onClick={() => setDrawer(false)}>
                <X aria-hidden className="size-5" />
                <span className="sr-only">{t.nav.closeMenu}</span>
              </button>
            </div>
            <Sidebar collapsed={false} path={path} inDrawer onGuide={() => setDrawer(false)} />
          </div>
        </div>
      )}

      {ready && profile && !demo && <Tour />}
      <Toasts />
    </div>
    )}
    </>
  );
}

function Sidebar({ collapsed, onToggle, path, inDrawer = false, onGuide }: { collapsed: boolean; onToggle?: () => void; path: string; inDrawer?: boolean; onGuide?: () => void }) {
  const { t } = useT();
  const { profile, about } = useAppState();
  const ready = useReady();
  const listRef = useRef<HTMLUListElement>(null);
  const [mark, setMark] = useState<number | null>(null);
  const active = NAV.findIndex((n) => isCurrent(path, n.href));

  // The white tile slides to the current page.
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
          {!collapsed && <Link href="/" className="flex items-center gap-2.5 font-serif text-2xl leading-[0.9] font-extrabold"><Logo className="size-8" follow />{t.app.name}</Link>}
          <button type="button" onClick={onToggle} className="grid size-10 place-items-center rounded-lg text-soft hover:bg-wash hover:text-ink" title={collapsed ? t.nav.expand : t.nav.collapse}>
            {collapsed ? <PanelRightOpen aria-hidden className="size-5" /> : <PanelRightClose aria-hidden className="size-5" />}
            <span className="sr-only">{collapsed ? t.nav.expand : t.nav.collapse}</span>
          </button>
        </div>
      )}

      <Link href={profile ? "/profile" : "/onboarding"} className={clsx("group mt-1 flex items-center gap-3 bg-wash transition-colors hover:bg-course-soft", collapsed ? "justify-center p-1.5" : "p-2.5")}>
        {ready && profile ? (
          <span className="relative">
            <Ring value={percent} size={collapsed ? 44 : 48} stroke={3} label={t.nav.complete(percent)}>{""}</Ring>
            <span className="absolute inset-[5px]"><Avatar name={name} photo={about.photo} color={about.color} size={collapsed ? 34 : 38} /></span>
          </span>
        ) : (
          <span className="grid size-11 place-items-center bg-course-soft text-course"><UserRound aria-hidden className="size-5" /></span>
        )}
        {!collapsed && (
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-semibold">{ready && profile ? name : t.nav.signedOut}</span>
            <span className="block text-sm leading-snug text-soft">{ready && profile ? t.nav.complete(percent) : t.nav.setUp}</span>
          </span>
        )}
      </Link>

      <nav aria-label={t.nav.main} data-tour={inDrawer ? undefined : "menu"} className="relative mt-5">
        {/* A white tile slides behind the current page. */}
        {mark !== null && <span aria-hidden className="nav-mark absolute inset-x-0 h-12 -translate-y-1/2 bg-white" style={{ top: mark }} />}
        <ul ref={listRef} className="relative">
          {NAV.map((n) => {
            const on = isCurrent(path, n.href);
            return (
              <li key={n.id}>
                <Link
                  href={n.href}
                  aria-current={on ? "page" : undefined}
                  title={collapsed ? t.nav[n.id] : undefined}
                  className={clsx("flex h-12 items-center gap-3 font-serif text-[1.625rem] leading-none font-extrabold transition-colors duration-300", collapsed ? "justify-center" : "px-3", on ? "text-[#0b1550]" : "text-soft hover:text-ink")}
                >
                  <n.Icon aria-hidden className="size-[1.15rem] shrink-0" />
                  <span className={clsx(collapsed ? "sr-only" : "flex-1 truncate")}>{t.nav[n.id]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {ready && profile && (
        <button type="button" onClick={() => { onGuide?.(); startTour(); }} title={t.tour.open} className={clsx("mt-4 flex min-h-11 items-center gap-3 rounded-lg text-soft transition-colors hover:bg-wash hover:text-ink", collapsed ? "justify-center" : "px-3")}>
          <CircleHelp aria-hidden className="size-[1.15rem] shrink-0" />
          <span className={clsx(collapsed && "sr-only")}>{t.tour.label}</span>
        </button>
      )}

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
          <button key={l} type="button" aria-pressed={l === lang} onClick={() => setLang(l)} className={clsx("grid size-10 place-items-center rounded-lg text-xs font-bold uppercase", l === lang ? "bg-paper text-course" : "text-soft hover:bg-wash")} title={LANG_INFO[l].native}>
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
      <button type="button" onClick={() => pick(next)} className="mx-auto grid size-10 place-items-center rounded-lg text-soft hover:bg-wash hover:text-ink" title={`${t.nav.theme}: ${current.title}`}>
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
        <button key={t.id} type="button" onClick={() => dismiss(t.id)} className={clsx("toast pointer-events-auto max-w-sm rounded-xl px-4 py-3 text-left text-[0.9375rem] font-medium", t.tone === "ok" ? "bg-ink text-paper" : "bg-stop text-paper")}>
          {t.text}
        </button>
      ))}
    </div>
  );
}

const LOGO_STAR = toPath(starPoints(8, 14.6, 0.62, -Math.PI / 2), 16, 16);

/** The compass mark: a needle in an eight-pointed star. With "follow", its needle turns towards the mouse pointer. */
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
      <path d={LOGO_STAR} fill="#1733c4" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
      <g ref={needle} className="logo-needle">
        <path d="M16 6.5 18.8 16H13.2Z" className="fill-gold" />
        <path d="M16 25.5 18.8 16H13.2Z" fill="white" />
      </g>
      <circle cx="16" cy="16" r="1.7" fill="#0b1550" />
    </svg>
  );
}
