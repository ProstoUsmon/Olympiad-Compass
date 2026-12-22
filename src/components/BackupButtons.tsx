"use client";
import { useT } from "@/i18n/store";
import { saveFile } from "@/lib/browser";
import { backupName, exportBackup } from "@/lib/storage";
import { toast } from "@/lib/toast";
import { useAppState } from "@/lib/useAppState";
import { Button } from "./ui";

export function BackupButtons({ name }: { name: string }) {
  const { t } = useT();
  const state = useAppState();
  const file = backupName("json", name);
  return (
    <Button onClick={async () => { const r = await saveFile(file, exportBackup(state), "application/json"); toast(r.ok ? t.backup.saved(file) : t.toast.failed, r.ok ? "ok" : "stop"); }}>
      {t.backup.json}
    </Button>
  );
}
