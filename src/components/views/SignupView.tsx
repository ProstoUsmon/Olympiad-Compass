"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, ShieldCheck } from "lucide-react";
import clsx from "clsx";
import { useT } from "@/i18n/store";
import { celebrate } from "@/lib/celebrate";
import { today } from "@/lib/dates";
import { shrink } from "@/lib/photo";
import { EMPTY_STATE, store } from "@/lib/storage";
import { toast } from "@/lib/toast";
import type { Profile } from "@/lib/types";
import { EMPTY_ABOUT } from "@/lib/schemas";
import { LanguageSwitch, Logo, ThemeSwitch } from "../AppShell";
import { ProfileWizard, WIZARD_STEPS } from "../ProfileWizard";
import { RestoreBackup } from "../RestoreBackup";
import { AVATAR_COLORS, Avatar, Button, Field } from "../ui";

const TOTAL = WIZARD_STEPS + 1;

/* Control points of the course drawn beside the form: start, one per step, finish. */
const POINTS: [number, number][] = [[70, 46], [206, 112], [92, 186], [214, 262], [100, 338], [216, 414], [108, 490], [204, 566]];
const segLen = (a: [number, number], b: [number, number]) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/**
 * First visit: register before the app opens. Five steps about the student, then an
 * account step with a photo or colour and a username. Everything is saved in this
 * browser only; there is no password because there is no server.
 */
export function SignupView() {
  const { t } = useT();
  const s = t.signup;
  const w = t.wizard;
  const p = t.profile;
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [color, setColor] = useState(0);
  const [username, setUsername] = useState("");
  const [photoError, setPhotoError] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const labels = [...w.steps, s.account];
  const onAccount = step === WIZARD_STEPS;

  const toAccount = (saved: Profile) => {
    setProfile(saved);
    if (!username) setUsername(saved.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 24));
    setStep(WIZARD_STEPS);
    requestAnimationFrame(() => heading.current?.focus());
  };

  const pick = async (f: File | undefined) => {
    if (!f) return;
    try {
      setPhoto(await shrink(f));
      setPhotoError(false);
    } catch {
      setPhotoError(true);
    }
  };

  const enter = () => {
    if (!profile) return;
    setWelcome(true);
    celebrate({ count: 180 });
    window.setTimeout(() => {
      store.set(() => ({ ...EMPTY_STATE, profile, planStart: today(), about: { ...EMPTY_ABOUT, photo, color, username } }));
      document.documentElement.classList.remove("no-account");
      window.scrollTo(0, 0);
      router.push("/");
      toast(s.welcome(profile.name));
    }, 1500);
  };

  // The course: route drawn up to the current control.
  const reached = Math.min(step + 1, POINTS.length - 1);
  const drawn = POINTS.slice(0, reached + 1);
  const full = POINTS.slice(1).reduce((sum, pt, i) => sum + segLen(POINTS[i]!, pt), 0);
  const upTo = drawn.slice(1).reduce((sum, pt, i) => sum + segLen(drawn[i]!, pt), 0);

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(22rem,40%)_1fr]">
      {/* The map side. */}
      <aside className="relative overflow-hidden bg-course-deep text-white lg:sticky lg:top-0 lg:h-dvh">
        <div className="aurora" aria-hidden><i /><i /><i /></div>
        <svg className="contours absolute inset-0 size-full opacity-30" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" aria-hidden>
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M-20 ${80 + i * 70} C 80 ${40 + i * 70}, 160 ${130 + i * 70}, 260 ${70 + i * 70} S 420 ${110 + i * 70}, 440 ${60 + i * 70}`} fill="none" stroke="#c79a6b" strokeWidth="1.2" style={{ animationDelay: `${-i * 1.3}s` }} />
          ))}
        </svg>
        <div className="relative flex h-full flex-col gap-6 p-6 lg:p-10">
          <div className="flex items-center gap-3 font-serif text-xl font-semibold"><Logo className="size-9" follow />{t.app.name}</div>

          {/* Phones: a row of controls. */}
          <ol className="flex items-center gap-1.5 lg:hidden" aria-label={s.course}>
            {labels.map((label, i) => (
              <li key={label} className="flex flex-1 items-center gap-1.5">
                <span className={clsx("grid size-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold transition-colors duration-500", i < step ? "border-gold bg-gold text-course-deep" : i === step ? "border-gold text-gold" : "border-white/30 text-white/50")} aria-current={i === step ? "step" : undefined}>
                  {i < step ? <Check aria-hidden className="size-4" /> : i + 1}
                  <span className="sr-only">{label}</span>
                </span>
                {i < labels.length - 1 && <span className={clsx("h-0.5 flex-1 rounded transition-colors duration-500", i < step ? "bg-gold" : "bg-white/20")} />}
              </li>
            ))}
          </ol>

          {/* Larger screens: an orienteering course from start to finish. */}
          <div className="relative hidden min-h-0 flex-1 lg:block" aria-hidden>
            <div className="absolute inset-y-0 left-1/2 aspect-[300/620] max-h-[38rem] -translate-x-1/2">
            <svg viewBox="0 0 300 620" className="absolute inset-0 size-full overflow-visible">
              <polyline points={POINTS.map((pt) => pt.join(",")).join(" ")} fill="none" stroke="white" strokeOpacity="0.22" strokeWidth="2" strokeDasharray="5 7" />
              <polyline
                key={step}
                className="route-draw"
                points={POINTS.map((pt) => pt.join(",")).join(" ")}
                fill="none" stroke="#ffc83d" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"
                style={{ ["--len" as string]: full, ["--to" as string]: full - upTo, strokeDashoffset: full - upTo }}
              />
              <path d={`M${POINTS[0]![0]} ${POINTS[0]![1] - 15} l13 22 h-26Z`} fill="none" stroke="#ffc83d" strokeWidth="2.6" />
              {POINTS.slice(1, -1).map(([x, y], i) => {
                const state = i < step ? "done" : i === step ? "now" : "next";
                return (
                  <g key={i}>
                    {state === "now" && <circle className="pulse-ring" cx={x} cy={y} r="15" fill="none" stroke="#ffc83d" strokeWidth="2" />}
                    <circle cx={x} cy={y} r="15" fill={state === "done" ? "#ffc83d" : "transparent"} stroke={state === "next" ? "rgb(255 255 255 / 0.45)" : "#ffc83d"} strokeWidth="2.6" className="transition-[fill] duration-500" />
                    {state === "done" ? <path d={`M${x - 6} ${y} l4 4.5 l8 -9`} fill="none" stroke="#0b1f4d" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /> : <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill={state === "now" ? "#ffc83d" : "rgb(255 255 255 / 0.6)"}>{i + 1}</text>}
                  </g>
                );
              })}
              <circle cx={POINTS[7]![0]} cy={POINTS[7]![1]} r="15" fill="none" stroke={step >= TOTAL ? "#ffc83d" : "rgb(255 255 255 / 0.45)"} strokeWidth="2.6" />
              <circle cx={POINTS[7]![0]} cy={POINTS[7]![1]} r="9" fill="none" stroke={step >= TOTAL ? "#ffc83d" : "rgb(255 255 255 / 0.45)"} strokeWidth="2.6" />
            </svg>
            {[s.start, ...labels, s.finish].map((label, i) => {
              const [x, y] = POINTS[i]!;
              const left = x > 150;
              return (
                <span
                  key={label + i}
                  className={clsx("absolute -translate-y-1/2 text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-500", i - 1 === step ? "text-gold" : i - 1 < step ? "text-white" : "text-white/55")}
                  style={{ top: `${(y / 620) * 100}%`, ...(left ? { right: `${100 - ((x - 26) / 300) * 100}%` } : { left: `${((x + 26) / 300) * 100}%` }) }}
                >
                  {label}
                </span>
              );
            })}
            </div>
          </div>

          <p className="flex items-start gap-2 text-sm text-white/70"><ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />{s.privacy}</p>
        </div>
      </aside>

      {/* The form side. */}
      <main id="main" className="relative flex flex-col">
        <div className="flex items-center justify-end gap-2 px-4 pt-4 lg:px-10">
          <div className="w-44"><LanguageSwitch bare /></div>
          <div className="w-36"><ThemeSwitch bare /></div>
        </div>
        <div className="w-full max-w-2xl flex-1 px-5 py-8 lg:px-14 lg:py-12">
          <p className="text-sm font-semibold text-course num">{s.stepOf(step + 1, TOTAL)}</p>
          <h1 className="mt-1">{s.title}</h1>
          <p className="mt-3 mb-10 max-w-[56ch] text-lg text-soft">{s.lead}</p>

          <div className={clsx(onAccount && "hidden")}>
            <ProfileWizard initial={null} seed={profile} compact onStep={setStep} finalLabel={w.next} onSave={toAccount} />
          </div>

          {onAccount && profile && (
            <form className="enter max-w-2xl" noValidate onSubmit={(e) => { e.preventDefault(); enter(); }}>
              <h2 ref={heading} tabIndex={-1} className="mb-2 outline-none">{s.accountHeading}</h2>
              <p className="mb-8 max-w-[56ch] text-soft">{s.accountLead}</p>

              <div className="flex flex-wrap items-center gap-6">
                <div className="relative">
                  <Avatar name={profile.name} photo={photo} color={color} size={112} className="pop ring-4 ring-course-soft" key={`${photo ?? ""}${color}`} />
                  <button type="button" onClick={() => file.current?.click()} className="absolute -right-1 -bottom-1 grid size-10 place-items-center rounded-full bg-course text-course-ink shadow-lg hover:brightness-110">
                    <Camera aria-hidden className="size-5" />
                    <span className="sr-only">{p.choose}</span>
                  </button>
                </div>
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => file.current?.click()}>{p.choose}</Button>
                    {photo && <Button tone="quiet" onClick={() => setPhoto(null)}>{p.removePhoto}</Button>}
                  </div>
                  <input ref={file} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => void pick(e.target.files?.[0])} />
                  {photoError && <p className="text-sm text-stop">{p.photoError}</p>}
                  <p className="max-w-[46ch] text-sm text-soft">{p.photoHint}</p>
                </div>
              </div>

              <fieldset className="mt-8">
                <legend className="mb-2 font-medium">{p.color}</legend>
                <div className="flex flex-wrap gap-2.5">
                  {AVATAR_COLORS.map((c, i) => (
                    <button key={c} type="button" aria-pressed={color === i} onClick={() => setColor(i)} className={clsx("size-10 rounded-full ring-offset-2 ring-offset-paper transition-transform hover:scale-110", color === i && "ring-2 ring-ink")} style={{ background: c }}>
                      <span className="sr-only">{i + 1}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="mt-8 max-w-sm">
                <Field label={p.username} hint={p.usernameHint}>
                  {(a) => (
                    <div className="relative">
                      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-soft">@</span>
                      <input {...a} className="field pl-8" value={username} maxLength={24} autoComplete="username" onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} />
                    </div>
                  )}
                </Field>
              </div>

              <div className="mt-10 flex flex-wrap gap-3">
                <Button type="submit" tone="primary" className="min-h-12 px-6 text-base">{s.enter}</Button>
                <Button onClick={() => { setStep(WIZARD_STEPS - 1); }}>{w.back}</Button>
              </div>
            </form>
          )}

          <section className="mt-14 border-t border-line pt-8">
            <p className="mb-3 font-medium">{s.haveBackup}</p>
            <RestoreBackup onDone={() => { document.documentElement.classList.remove("no-account"); router.push("/"); }} />
          </section>
        </div>
      </main>

      {welcome && profile && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-course-deep/80 backdrop-blur-sm" role="status">
          <div className="welcome text-center text-white">
            <Avatar name={profile.name} photo={photo} color={color} size={120} className="mx-auto ring-4 ring-gold" />
            <p className="mt-5 font-serif text-[clamp(2rem,5vw,3.25rem)] font-semibold">{s.welcome(profile.name)}</p>
            <p className="mt-2 text-lg text-white/75">{s.welcomeSub}</p>
          </div>
        </div>
      )}
    </div>
  );
}
