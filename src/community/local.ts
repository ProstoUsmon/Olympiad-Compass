/** The community on one device. Nothing leaves the browser; useful for trying it out. */
import { EMPTY_PERSON, type Backend, type Everyone, type PersonDoc } from "./types";

const KEY = "olympiad-compass:community";
const ME = "me";

function read(): PersonDoc {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as PersonDoc | null;
    return raw && Array.isArray(raw.posts) ? { ...EMPTY_PERSON, ...raw } : EMPTY_PERSON;
  } catch {
    return EMPTY_PERSON;
  }
}

export function localBackend(): Backend {
  const listeners = new Set<(all: Everyone) => void>();
  const emit = () => {
    const all: Everyone = { [ME]: read() };
    listeners.forEach((l) => l(all));
  };
  return {
    kind: "local",
    shared: false,
    me: ME,
    canWrite: true,
    watch(onData) {
      listeners.add(onData);
      queueMicrotask(emit);
      const onStorage = (e: StorageEvent) => e.key === KEY && emit();
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(onData);
        window.removeEventListener("storage", onStorage);
      };
    },
    async change(update) {
      const next = { ...update(read()), updatedAt: Date.now() };
      localStorage.setItem(KEY, JSON.stringify(next));
      emit();
    },
  };
}
