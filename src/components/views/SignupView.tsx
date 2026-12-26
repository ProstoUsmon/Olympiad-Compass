"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, ShieldCheck } from "lucide-react";
import clsx from "clsx";
import { useT } from "@/i18n/store";
import { celebrate } from "@/lib/celebrate";
import { today } from "@/lib/dates";
import { starPoints, toPath } from "@/lib/girih";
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

/** Twelve kites around a star. Every finished step glazes two more of them. */
function StepStar({ step, className }: { step: number; className?: string }) {
  const outer = starPoints(12, 96, 0.92, -Math.PI / 2);
  const inner = starPoints(12, 44, 0.95, -Math.PI / 2);
  return (
    <svg aria-hidden viewBox="-100 -100 200 200" className={className}>
      <g className="transition-transform duration-1000 ease-[cubic-bezier(0.2,0.9,0.2,1)]" style={{ transform: `rotate(${step * 30}deg)` }}>
        {Array.from({ length: 12 }, (_, i) => {
          const at = (list: [number, number][], k: number) => list[(k + 24) % 24]!;
          const kite = [at(outer, i * 2), at(outer, i * 2 + 1), at(inner, i * 2), at(outer, i * 2 - 1)];
          const pair = Math.floor(i / 2);
          return <path key={i} d={toPath(kite)} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" className="transition-[fill] duration-700" style={{ fill: pair < step ? "#ffb71b" : pair === step ? "#16b3aa" : "#2846e2", transitionDelay: `${(i % 2) * 140}ms` }} />;
        })}
        <path d={toPath(inner)} fill="#1733c4" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        <path d={toPath(starPoints(12, 17, 0.9, -Math.PI / 2))} fill="#fff" />
      </g>
    </svg>
  );
}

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

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(22rem,40%)_1fr]">
      {/* The tile side: a star with one pair of points for every step. */}
      <aside className="glaze relative flex flex-col gap-6 overflow-hidden p-6 lg:sticky lg:top-0 lg:h-dvh lg:p-10">
        <div className="flex items-center gap-3 font-serif text-3xl leading-none font-extrabold"><Logo className="size-9" follow />{t.app.name}</div>
        <StepStar step={step} className="mx-auto hidden min-h-0 w-full max-w-[30rem] flex-1 lg:block" />
        <ol className="flex gap-1 lg:grid lg:grid-cols-2 lg:gap-x-8 lg:gap-y-1" aria-label={s.course}>
          {labels.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined} className="flex-1">
              <span aria-hidden className={clsx("block h-2 transition-colors duration-500 lg:hidden", i < step ? "bg-gold" : i === step ? "bg-white" : "bg-[#2f4de0]")} />
              <span className={clsx("flex items-baseline gap-3 font-serif text-2xl font-extrabold transition-colors duration-500 max-lg:sr-only", i < step ? "text-gold" : i === step ? "text-white" : "text-[#8fa1ff]")}><span className="num w-4">{i + 1}</span>{label}</span>
            </li>
          ))}
        </ol>
        <p className="flex items-start gap-2 text-sm text-soft"><ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />{s.privacy}</p>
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
                  <Avatar name={profile.name} photo={photo} color={color} size={112} className="pop" key={`${photo ?? ""}${color}`} />
                  <button type="button" onClick={() => file.current?.click()} className="absolute -right-1 -bottom-1 grid size-10 place-items-center bg-course text-course-ink hover:brightness-110">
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
                    <button key={c} type="button" aria-pressed={color === i} onClick={() => setColor(i)} className={clsx("size-10 ring-offset-2 ring-offset-paper transition-transform hover:scale-110", color === i && "ring-2 ring-ink")} style={{ background: c }}>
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
        <div className="fixed inset-0 z-[90] grid place-items-center bg-[#1733c4]" role="status">
          <div className="welcome text-center text-white">
            <Avatar name={profile.name} photo={photo} color={color} size={120} className="mx-auto" />
            <p className="mt-5 font-serif text-[clamp(3.5rem,9vw,7rem)] leading-none font-extrabold">{s.welcome(profile.name)}</p>
            <p className="mt-2 text-lg text-[#d3dbff]">{s.welcomeSub}</p>
          </div>
        </div>
      )}
    </div>
  );
}
