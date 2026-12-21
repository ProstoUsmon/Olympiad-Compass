"use client";
import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { useT } from "@/i18n/store";
import { importBackup, store } from "@/lib/storage";
import { toast } from "@/lib/toast";
import type { AppState } from "@/lib/types";
import { Button, Notice } from "./ui";

export function RestoreBackup({ onDone }: { onDone?: () => void }) {
  const { t } = useT();
  const p = t.planPage;
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<AppState | null>(null);

  const apply = (state: AppState) => {
    store.set(() => state);
    setPending(null);
    toast(p.restored);
    onDone?.();
  };
  const read = async (file: File | undefined) => {
    setError("");
    setPending(null);
    if (!file) return;
    if (file.size > 5_000_000) return setError(p.tooLarge);
    const result = importBackup(await file.text());
    if (!result.ok) return setError(result.error === "not_json" ? p.notJson : p.invalid(result.where));
    // Only ask when there is something to lose.
    if (store.get().profile && !store.get().demo) setPending(result.state);
    else apply(result.state);
  };

  return (
    <div className="space-y-3">
      <input ref={input} type="file" accept="application/json,.json" aria-label={p.backupFile} className="sr-only" tabIndex={-1} onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ""; }} />
      <Button onClick={() => input.current?.click()}><Upload aria-hidden className="size-4" />{p.restoreButton}</Button>
      {error && <Notice tone="stop" title={p.notRestored}>{error}</Notice>}
      {pending && (
        <Notice tone="ochre" title={p.replace(pending.profile?.name ?? p.emptyProfile)}>
          <p>{p.overwrite}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button tone="primary" onClick={() => apply(pending)}>{p.replaceYes}</Button>
            <Button onClick={() => setPending(null)}>{p.keep}</Button>
          </div>
        </Notice>
      )}
    </div>
  );
}
