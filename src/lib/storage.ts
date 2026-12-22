/** One place that reads and writes the browser's storage. Every value is checked before it is used. */
import { EMPTY_ABOUT, appStateSchema, backupSchema, migrateState } from "./schemas";
import { today } from "./dates";
import type { AppState } from "./types";

export const STORAGE_KEY = "olympiad-compass:v3";
const OLD_KEY = "olympiad-compass:v2";
const RESCUE_KEY = "olympiad-compass:unreadable";
/** The student's own data, parked here while they look at a sample profile. */
const OWN_KEY = "olympiad-compass:own";

export const EMPTY_STATE: AppState = {
  schemaVersion: 3,
  demo: null,
  profile: null,
  about: EMPTY_ABOUT,
  achievements: [],
  solved: [],
  targets: [],
  compare: [],
  planStart: null,
  topicsDone: [],
  milestonesDone: [],
  logs: [],
  errors: [],
  days: {},
};

type Listener = () => void;
const listeners = new Set<Listener>();
let state: AppState = EMPTY_STATE;
let loaded = false;
let saveFailed = false;

function read(): AppState {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(OLD_KEY);
  } catch {
    saveFailed = true; // Storage is switched off. The app still works until the tab closes.
  }
  if (!raw) return EMPTY_STATE;
  try {
    const parsed = appStateSchema.safeParse(migrateState(JSON.parse(raw)));
    if (parsed.success) return parsed.data;
  } catch {
    // Not JSON. Falls through to the rescue copy.
  }
  try {
    localStorage.setItem(RESCUE_KEY, raw); // Never throw away what we cannot read.
  } catch {
    /* nothing more to do */
  }
  return EMPTY_STATE;
}

const emit = () => listeners.forEach((l) => l());

export const store = {
  get(): AppState {
    if (!loaded && typeof window !== "undefined") {
      state = read();
      loaded = true;
    }
    return state;
  },
  set(update: (current: AppState) => AppState) {
    state = update(store.get());
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      saveFailed = false;
    } catch {
      saveFailed = true;
    }
    emit();
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      state = read(); // Another tab changed something.
      emit();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
  saveFailed: () => saveFailed,

  /** Shows a sample without touching the student's own data. */
  openDemo(demo: { id: string; profile: AppState["profile"]; targets: string[] }) {
    const current = store.get();
    if (!current.demo && current.profile) {
      try {
        localStorage.setItem(OWN_KEY, JSON.stringify(current));
      } catch {
        saveFailed = true;
        emit();
        return false; // Nowhere to park the real profile, so do not replace it.
      }
    }
    store.set(() => ({ ...EMPTY_STATE, demo: demo.id, profile: demo.profile, targets: demo.targets, planStart: today(), about: { ...EMPTY_ABOUT, color: 3, showInCommunity: false } }));
    return true;
  },
  own(): AppState | null {
    try {
      const parsed = appStateSchema.safeParse(migrateState(JSON.parse(localStorage.getItem(OWN_KEY) ?? "null")));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  },
  closeDemo() {
    const own = store.own();
    store.set(() => own ?? EMPTY_STATE);
    try {
      localStorage.removeItem(OWN_KEY);
    } catch {
      /* storage is off, so there was nothing parked */
    }
  },
};

export const exportBackup = (current: AppState): string =>
  JSON.stringify({ app: "olympiad-compass", exportedAt: new Date().toISOString(), state: current }, null, 2);

export type ImportResult = { ok: true; state: AppState } | { ok: false; error: "not_json" | "invalid"; where: string; detail: string };

export function importBackup(text: string): ImportResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "not_json", where: "", detail: "" };
  }
  if (json && typeof json === "object" && "state" in json) (json as { state: unknown }).state = migrateState((json as { state: unknown }).state);
  const parsed = backupSchema.safeParse(json);
  if (parsed.success) return { ok: true, state: parsed.data.state };
  const issue = parsed.error.issues[0];
  return { ok: false, error: "invalid", where: issue?.path.join(" > ") ?? "", detail: issue?.message ?? "" };
}

export const backupName = (extension: string, name?: string) => {
  const slug = (name ?? "").normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").toLowerCase();
  return `olympiad-compass${slug ? `-${slug}` : ""}-${today()}.${extension}`;
};
