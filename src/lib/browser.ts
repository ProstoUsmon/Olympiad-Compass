/** The few things that only a browser can do. Kept apart so everything else stays testable. */

export type SaveResult = { ok: true } | { ok: false; message: string };

export async function saveFile(name: string, content: string, type: string): Promise<SaveResult> {
  try {
    const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return { ok: true };
  } catch {
    return { ok: false, message: "The browser blocked this download. Try another browser." };
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function printPage(): SaveResult {
  window.print();
  return { ok: true };
}
