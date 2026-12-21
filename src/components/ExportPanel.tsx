"use client";
import { type ReactNode } from "react";
import { useT } from "@/i18n/store";
import { copyText, printPage, saveFile } from "@/lib/browser";
import { buildIcs } from "@/lib/icsExport";
import { buildMarkdown } from "@/lib/markdownExport";
import { backupName, exportBackup } from "@/lib/storage";
import { toast } from "@/lib/toast";
import { useAppState } from "@/lib/useAppState";
import type { Plan } from "@/lib/planGenerator";
import type { Olympiad, Profile } from "@/lib/types";
import { RestoreBackup } from "./RestoreBackup";
import { Button } from "./ui";

export function BackupButtons({ name }: { name: string }) {
  const { t } = useT();
  const state = useAppState();
  const file = backupName("json", name);
  return (
    <Button onClick={async () => { const r = await saveFile(file, exportBackup(state), "application/json"); toast(r.ok ? t.planPage.saved(file) : t.toast.failed, r.ok ? "ok" : "stop"); }}>
      {t.planPage.json}
    </Button>
  );
}

export function ExportPanel({ profile, targets, plan, now }: { profile: Profile; targets: Olympiad[]; plan: Plan; now: string }) {
  const { t, lang } = useT();
  const p = t.planPage;
  const state = useAppState();
  const markdown = () => buildMarkdown(profile, targets, plan, state, now, lang);
  const save = async (file: string, content: string, type: string) => {
    const r = await saveFile(file, content, type);
    toast(r.ok ? p.saved(file) : t.toast.failed, r.ok ? "ok" : "stop");
  };

  return (
    <div className="max-w-3xl">
      <h2>{p.take}</h2>
      <p className="mt-2 text-soft">{p.local}</p>
      <div className="mt-4 divide-y divide-line border-y border-line">
        <Item title={p.brief} text={p.briefText}>
          <Button tone="primary" onClick={() => void save(backupName("md", profile.name), markdown(), "text/markdown")}>{p.md}</Button>
          <Button onClick={async () => toast((await copyText(markdown())) ? p.copied : p.copyFailed, "ok")}>{p.copy}</Button>
        </Item>
        <Item title={p.paper} text={p.paperText}>
          <Button onClick={() => { printPage(); toast(p.printOpened); }}>{p.print}</Button>
        </Item>
        <Item title={p.calendar} text={p.calendarText(plan.milestones.length)}>
          <Button disabled={plan.milestones.length === 0} onClick={() => void save(backupName("ics", profile.name), buildIcs(plan.milestones, new Date(), lang), "text/calendar")}>{p.ics}</Button>
        </Item>
        <Item title={p.full} text={p.fullText}>
          <BackupButtons name={profile.name} />
        </Item>
        <Item title={p.restore} text={p.restoreText}><RestoreBackup /></Item>
      </div>
    </div>
  );
}

const Item = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <div className="grid gap-x-8 gap-y-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
    <div><h3>{title}</h3><p className="mt-1 max-w-[52ch] text-soft">{text}</p></div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);
