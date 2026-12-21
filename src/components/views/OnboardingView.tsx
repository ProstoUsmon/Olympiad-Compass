"use client";
import { useRouter } from "next/navigation";
import { showMatchesNext } from "@/lib/exploreState";
import { useT } from "@/i18n/store";
import { EMPTY_STATE, store } from "@/lib/storage";
import { toast } from "@/lib/toast";
import { useAppState, useReady } from "@/lib/useAppState";
import { today } from "@/lib/dates";
import { DemoProfilesBar } from "../DemoProfilesBar";
import { ProfileWizard } from "../ProfileWizard";
import { RestoreBackup } from "../RestoreBackup";
import { PageHead } from "../ui";

export function OnboardingView() {
  const { t } = useT();
  const w = t.wizard;
  const ready = useReady();
  const router = useRouter();
  const state = useAppState();
  // While a sample is open, this page still edits the student's own profile.
  const own = ready ? (state.demo ? store.own() : state) : null;

  return (
    <div className="shell">
      <PageHead title={own?.profile ? w.titleEdit : w.titleNew}>
        <p>{w.intro}</p>
      </PageHead>
      <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1fr)_18rem]">
        {ready ? (
          <ProfileWizard
            key={own?.profile ? "edit" : "new"}
            initial={own?.profile ?? null}
            onSave={(profile) => {
              const base = own ?? EMPTY_STATE;
              const fresh = !base.profile;
              if (state.demo) store.closeDemo();
              store.set(() => ({ ...base, demo: null, profile, planStart: base.planStart ?? today() }));
              toast(w.savedTitle);
              if (!fresh) showMatchesNext();
              router.push(fresh ? "/profile" : "/explore");
            }}
          />
        ) : (
          <div className="min-h-[40rem]" />
        )}
        <aside className="space-y-10">
          <section>
            <p className="mb-2 font-medium">{w.backup}</p>
            <RestoreBackup onDone={() => router.push("/plan")} />
          </section>
          <div className="[&_div]:sm:grid-cols-1"><DemoProfilesBar title={w.lookAround} /></div>
        </aside>
      </div>
    </div>
  );
}
