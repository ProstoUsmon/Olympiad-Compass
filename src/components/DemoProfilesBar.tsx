"use client";
import { useRouter } from "next/navigation";
import { showMatchesNext } from "@/lib/exploreState";
import clsx from "clsx";
import { DEMO_PROFILES } from "@/data/demoProfiles";
import { countryName } from "@/data/countries";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { store } from "@/lib/storage";
import { useAppState } from "@/lib/useAppState";
import { Avatar } from "./ui";

/** One click fills the app with a sample student. The visitor's own profile is kept safe. */
export function DemoProfilesBar({ go = "/explore", title, onOpen }: { go?: string; title?: string; onOpen?: () => void }) {
  const router = useRouter();
  const { t, lang } = useT();
  const { demo } = useAppState();
  const heading = title ?? t.explore.orSample;
  return (
    <section aria-label={heading}>
      <p className="mb-2 font-medium">{heading}</p>
      <div className="grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(15rem,1fr))]">
        {DEMO_PROFILES.map((d, i) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={demo === d.id}
            onClick={() => {
              if (!store.openDemo(d)) return;
              if (onOpen) onOpen();
              else {
                if (go === "/explore") showMatchesNext();
                router.push(go);
              }
            }}
            className={clsx("flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors", demo === d.id ? "border-course bg-course-soft" : "border-line bg-paper hover:border-line-strong")}
          >
            <Avatar name={d.profile.name} color={i + 1} size={40} />
            <span className="min-w-0">
              <span className="block font-medium">{pick(d.label, lang)}</span>
              <span className="block text-sm text-soft">{pick(d.blurb, lang)} · {countryName(d.profile.country, lang)}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
