"use client";
import Link from "next/link";
import clsx from "clsx";
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ComponentProps, type ReactNode } from "react";
import { useT } from "@/i18n/store";

type Tone = "primary" | "outline" | "quiet" | "ghost";

const tones: Record<Tone, string> = {
  primary: "shine bg-course text-course-ink hover:brightness-110 active:brightness-95 shadow-[0_1px_0_rgb(0_0_0/0.08)]",
  outline: "border border-line-strong text-ink hover:border-ink hover:bg-wash",
  quiet: "text-course hover:bg-course-soft",
  ghost: "text-soft hover:bg-wash hover:text-ink",
};
const shape =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-[0.9375rem] font-medium transition-[background-color,border-color,filter,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

export function Button({ tone = "outline", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return <button type="button" className={clsx(shape, tones[tone], className)} {...props} />;
}

export function ButtonLink({ tone = "outline", className, ...props }: ComponentProps<typeof Link> & { tone?: Tone }) {
  return <Link className={clsx(shape, tones[tone], className)} {...props} />;
}

/** Links to other sites open in a new tab and say so to screen readers. */
export function Out({ href, children, className, plain }: { href: string; children: ReactNode; className?: string; plain?: boolean }) {
  const { lang } = useT();
  const note = { en: " (opens in a new tab)", ru: " (откроется в новой вкладке)", uz: " (yangi oynada ochiladi)" }[lang];
  return (
    <a href={href} target="_blank" rel="noreferrer noopener" className={clsx(!plain && "link", "break-words", className)}>
      {children}
      <span className="sr-only">{note}</span>
    </a>
  );
}

export type TagTone = "plain" | "land" | "course" | "stop" | "ochre" | "water";
export function Tag({ children, tone = "plain", className }: { children: ReactNode; tone?: TagTone; className?: string }) {
  const styles: Record<TagTone, string> = {
    plain: "bg-wash text-soft",
    land: "bg-land-soft text-land-ink",
    course: "bg-course-soft text-course",
    stop: "bg-stop-soft text-stop",
    ochre: "bg-ochre-soft text-ochre",
    water: "bg-water-soft text-water",
  };
  return <span className={clsx("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm leading-6", styles[tone], className)}>{children}</span>;
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode }) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">{label}</label>
      {hint && <p id={`${id}-hint`} className="mb-2 text-sm text-soft">{hint}</p>}
      {children({ id, "aria-describedby": described, "aria-invalid": error ? true : undefined })}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-stop">{error}</p>}
    </div>
  );
}

/** A set of radio buttons drawn as tiles. Arrow keys work because they are real radios. */
export function Choices<T extends string>({ legend, hint, value, onChange, options, columns = "sm:grid-cols-2" }: {
  legend: string;
  hint?: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; hint?: string }[];
  columns?: string;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">{legend}</legend>
      {hint && <p className="mb-2 text-sm text-soft">{hint}</p>}
      <div className={clsx("grid gap-2", columns)}>
        {options.map((o) => (
          <label
            key={o.value}
            className={clsx(
              "flex min-h-11 items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-course",
              value === o.value ? "border-course bg-course-soft" : "border-line-strong hover:bg-wash",
            )}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="mt-1 size-4 shrink-0 accent-(--course) outline-none" />
            <span>
              <span className="block leading-snug">{o.label}</span>
              {o.hint && <span className="mt-0.5 block text-sm leading-snug text-soft">{o.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** A compact one-of-many switch, used for language, theme and view modes. */
export function Segmented<T extends string>({ label, value, onChange, options, className, size = "md" }: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: ReactNode; title?: string }[];
  className?: string;
  size?: "sm" | "md";
}) {
  const name = useId();
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <fieldset className={clsx("relative grid rounded-lg bg-wash p-0.5", className)} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      <legend className="sr-only">{label}</legend>
      <span
        aria-hidden
        className="absolute inset-y-0.5 left-0.5 rounded-md bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.12)] transition-transform duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)]"
        style={{ width: `calc((100% - 4px) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map((o) => (
        <label key={o.value} title={o.title} className={clsx("relative z-10 flex items-center justify-center gap-1.5 rounded-md text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-course", size === "sm" ? "min-h-8 px-2" : "min-h-10 px-3", o.value === value ? "text-ink" : "text-soft hover:text-ink")}>
          <input type="radio" name={name} className="sr-only" checked={o.value === value} onChange={() => onChange(o.value)} />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

export function Check({ checked, onChange, children, className }: { checked: boolean; onChange: () => void; children: ReactNode; className?: string }) {
  return (
    <label className={clsx("flex min-h-11 items-start gap-3 py-2", className)}>
      <input type="checkbox" checked={checked} onChange={onChange} className="tick mt-1 size-4.5 shrink-0 accent-(--course)" />
      <span className={clsx("leading-snug transition-colors", checked && "text-soft line-through decoration-1")}>{children}</span>
    </label>
  );
}

export function PageHead({ title, kicker, children, aside }: { title: ReactNode; kicker?: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return (
    <header className="enter flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pt-8 pb-8 sm:pt-12">
      <div className="max-w-[46rem]">
        {kicker && <div className="mb-3 text-soft">{kicker}</div>}
        <h1>{title}</h1>
        {children && <div className="mt-4 max-w-[62ch] text-lg text-soft">{children}</div>}
      </div>
      {aside}
    </header>
  );
}

export function Notice({ tone, title, children }: { tone: "stop" | "ochre" | "land" | "water"; title: string; children?: ReactNode }) {
  const styles = { stop: "bg-stop-soft text-stop", ochre: "bg-ochre-soft text-ochre", land: "bg-land-soft text-land-ink", water: "bg-water-soft text-water" };
  return (
    <div className={clsx("rounded-lg px-4 py-3", styles[tone])}>
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 text-ink">{children}</div>}
    </div>
  );
}

/** Counts up from zero the first time it is drawn. */
export function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(target);
  const first = useRef(true);
  useEffect(() => {
    if (!first.current || typeof window === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    first.current = false;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - (1 - k) ** 3)));
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

/** A score or progress ring. The arc draws itself in. */
export function Ring({ value, max = 100, size = 56, stroke = 5, label, tone = "course", children }: { value: number; max?: number; size?: number; stroke?: number; label: string; tone?: "course" | "water" | "ochre" | "stop" | "soft"; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const share = Math.max(0, Math.min(1, value / max));
  const color = { course: "stroke-course", water: "stroke-water", ochre: "stroke-ochre", stop: "stroke-stop", soft: "stroke-line-strong" }[tone];
  return (
    <span role="img" aria-label={label} className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} className="fill-none stroke-line" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} className={clsx("ring-arc fill-none", color)} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} style={{ ["--ring-off" as string]: c * (1 - share), strokeDashoffset: c * (1 - share) }} />
      </svg>
      <span className="relative num text-sm font-semibold">{children}</span>
    </span>
  );
}

/** Tabs with arrow-key support (WAI-ARIA tabs pattern). */
export function Tabs<T extends string>({ label, tabs, value, onChange, className }: { label: string; tabs: { id: T; label: ReactNode }[]; value: T; onChange: (id: T) => void; className?: string }) {
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (i: number) => {
    const n = (i + tabs.length) % tabs.length;
    onChange(tabs[n]!.id);
    refs.current[n]?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className={clsx("scroll-x flex gap-1 border-b border-line", className)}>
      {tabs.map((t, i) => (
        <button
          key={t.id}
          ref={(el) => { refs.current[i] = el; }}
          role="tab"
          type="button"
          id={`${base}-${t.id}`}
          aria-selected={value === t.id}
          tabIndex={value === t.id ? 0 : -1}
          onClick={() => onChange(t.id)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") move(i + 1);
            else if (e.key === "ArrowLeft") move(i - 1);
            else if (e.key === "Home") move(0);
            else if (e.key === "End") move(tabs.length - 1);
            else return;
            e.preventDefault();
          }}
          className={clsx("relative -mb-px min-h-11 shrink-0 border-b-2 px-3 font-medium whitespace-nowrap transition-colors", value === t.id ? "border-course text-ink" : "border-transparent text-soft hover:text-ink")}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export const AVATAR_COLORS = ["#1d4ed8", "#0e7c86", "#2f7d4f", "#b4530e", "#6b3fa0", "#be185d", "#9c2a2a", "#56606b"];

/** A photo if the student added one, otherwise their initials on their colour. */
export function Avatar({ name, photo, color = 0, size = 40, className }: { name: string; photo?: string | null; color?: number; size?: number; className?: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join("") || "?";
  if (photo)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo} alt="" width={size} height={size} className={clsx("shrink-0 rounded-full object-cover", className)} style={{ width: size, height: size }} />;
  return (
    <span aria-hidden className={clsx("grid shrink-0 place-items-center rounded-full font-semibold text-white", className)} style={{ width: size, height: size, background: AVATAR_COLORS[color % AVATAR_COLORS.length], fontSize: size * 0.38 }}>
      {initials}
    </span>
  );
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line-strong px-6 py-10 text-center">
      <p className="font-serif text-xl font-semibold">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-[52ch] text-soft">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
