"use client";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { useT } from "@/i18n/store";
import { Button } from "./ui";

const KEY = "olympiad-compass:tour";
const START = "olympiad-compass:tour-start";

/** Each step opens a page and points at the element marked data-tour="<id>". */
const STEPS = [
  { id: "menu", path: "/" },
  { id: "forMe", path: "/explore" },
  { id: "search", path: "/explore" },
  { id: "card", path: "/explore" },
  { id: "past", path: "/olympiad/imo" },
  { id: "today", path: "/plan" },
  { id: "ideas", path: "/plan" },
  { id: "calendar", path: "/plan" },
  { id: "backup", path: "/profile" },
] as const;

export const startTour = () => window.dispatchEvent(new Event(START));

const clean = (p: string) => p.replace(/\/+$/, "") || "/";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The marked element that is on screen in this layout: the menu exists once for phones and once for desktops. */
const find = (id: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-tour="${id}"]`)].find((el) => el.getClientRects().length > 0) ?? null;

interface Box { top: number; left: number; width: number; height: number }

/** Shown once after registration, and again from the menu. */
export function Tour() {
  const { t } = useT();
  const s = t.tour;
  const router = useRouter();
  const path = clean(usePathname());
  // null: closed. -1: the invitation. 0 and up: a step.
  const [step, setStep] = useState<number | null>(null);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [settled, setSettled] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const [cardHeight, setCardHeight] = useState(240);
  const back = useRef<Element | null>(null);

  const close = useCallback(() => {
    setStep(null);
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* it may be offered again next time */
    }
    if (back.current instanceof HTMLElement) back.current.focus();
  }, []);

  useEffect(() => {
    const start = () => {
      back.current = document.activeElement;
      setStep(0);
    };
    window.addEventListener(START, start);
    let seen = true;
    try {
      seen = localStorage.getItem(KEY) !== null;
    } catch {
      /* storage is off: do not ask on every visit */
    }
    // Wait for the entry animation to finish before asking.
    const timer = seen ? 0 : window.setInterval(() => {
      if (document.documentElement.classList.contains("splash-on")) return;
      clearInterval(timer);
      setStep((x) => x ?? -1);
    }, 700);
    return () => {
      window.removeEventListener(START, start);
      clearInterval(timer);
    };
  }, []);

  const current = step !== null && step >= 0 ? STEPS[step]! : null;

  // Open the step's page, then look for its element there.
  useEffect(() => {
    setTarget(null);
    setBox(null);
    setSettled(false);
    if (!current) return;
    if (path !== current.path) {
      router.push(current.path);
      return;
    }
    let live = true;
    void (async () => {
      let el: HTMLElement | null = null;
      for (let i = 0; i < 30 && live && !el; i++) {
        await wait(80);
        el = find(current.id);
      }
      if (!live) return;
      if (el) {
        const fixed = el.closest("nav, aside") !== null;
        if (!fixed) el.scrollIntoView({ block: window.innerWidth < 1024 ? "start" : "center", behavior: "instant" });
        // On phones leave room for the top bar.
        if (!fixed && window.innerWidth < 1024) window.scrollBy({ top: -65, behavior: "instant" });
      }
      setTarget(el);
      setSettled(true);
    })();
    return () => {
      live = false;
    };
    // The router object is stable in Next, but not in every host.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, path]);

  // Keep the frame on the element while the page moves.
  useEffect(() => {
    if (!target) return;
    let frame = 0;
    let last = "";
    const follow = () => {
      const r = target.getBoundingClientRect();
      const key = [r.top, r.left, r.width, r.height].map(Math.round).join();
      if (key !== last) {
        last = key;
        setBox({ top: r.top, left: r.left, width: r.width, height: r.height });
      }
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const open = step === -1 || (step !== null && settled);
  useLayoutEffect(() => {
    if (!open || !card.current) return;
    setCardHeight(card.current.offsetHeight);
  }, [open, step, t, box?.width]);
  useEffect(() => {
    if (open) card.current?.focus({ preventScroll: true });
  }, [open, step]);

  if (step === null) return null;

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") return close();
    if (e.key !== "Tab") return;
    // Keep the keyboard inside the guide while it is open.
    const items = [...(card.current?.querySelectorAll<HTMLElement>("button") ?? [])];
    const first = items[0];
    const last = items.at(-1);
    if (e.shiftKey && (document.activeElement === first || document.activeElement === card.current)) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(360, vw - 32);
  const pad = 8;
  let place: { top: number; left: number } = { top: Math.max(16, (vh - cardHeight) / 2), left: (vw - width) / 2 };
  if (box) {
    const gap = 16;
    const below = box.top + box.height + pad + gap;
    const above = box.top - pad - gap - cardHeight;
    const centre = Math.min(Math.max(16, box.left + box.width / 2 - width / 2), vw - width - 16);
    if (below + cardHeight <= vh - 12) place = { top: below, left: centre };
    else if (above >= 12) place = { top: above, left: centre };
    else if (box.left - gap - pad - width >= 12) place = { top: Math.min(Math.max(16, box.top), vh - cardHeight - 16), left: box.left - gap - pad - width };
    else if (box.left + box.width + pad + gap + width <= vw - 12) place = { top: Math.min(Math.max(16, box.top), vh - cardHeight - 16), left: box.left + box.width + pad + gap };
    else place = { top: vh - cardHeight - 16, left: (vw - width) / 2 };
  }
  const text = current ? s.steps[current.id] : s.hello;
  const last = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[80] print:hidden" onKeyDown={onKey}>
      {box ? (
        <div aria-hidden className="absolute rounded-xl outline-3 outline-gold" style={{ top: box.top - pad, left: box.left - pad, width: box.width + pad * 2, height: box.height + pad * 2, boxShadow: "0 0 0 9999px rgb(8 15 32 / 0.62)" }} />
      ) : (
        <div aria-hidden className="absolute inset-0 bg-[rgb(8_15_32/0.62)]" />
      )}
      {open && (
        <div ref={card} role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-body" tabIndex={-1} className="absolute max-h-[calc(100dvh-2rem)] overflow-y-auto border-2 border-line-strong bg-paper p-5 outline-none" style={{ ...place, width }}>
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              {step >= 0 && <p className="num text-sm text-soft">{s.stepOf(step + 1, STEPS.length)}</p>}
              <h2 id="tour-title" className="text-4xl">{text.title}</h2>
            </div>
            <button type="button" onClick={close} className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-soft hover:bg-wash hover:text-ink"><X aria-hidden className="size-4" /><span className="sr-only">{s.skip}</span></button>
          </div>
          <p id="tour-body" className="mt-2 leading-relaxed">{text.body}</p>
          <div className="mt-5 flex items-center justify-between gap-2">
            {step <= 0 ? <Button tone="ghost" className="-ml-4" onClick={close}>{s.skip}</Button> : <Button tone="ghost" className="-ml-4" onClick={() => setStep(step - 1)}>{s.back}</Button>}
            <Button tone="primary" onClick={() => { if (last) { close(); router.push("/"); } else setStep(step + 1); }}>{step === -1 ? s.start : last ? s.finish : s.next}</Button>
          </div>
        </div>
      )}
    </div>
  );
}
