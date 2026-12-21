/**
 * The shared community inside a Claude artifact. Each person writes only their
 * own document (rules: people/{self}); the owner can remove anything.
 * Loaded only when the page runs where `claude.use` exists.
 */
import { EMPTY_PERSON, type Backend, type Everyone, type PersonDoc } from "./types";

interface Snap { exists: boolean; id: string; data(): unknown; metadata?: { fromCache?: boolean } }
interface QuerySnap { docs: Snap[]; metadata?: { fromCache?: boolean } }
interface DocRef { get(): Promise<Snap>; set(v: unknown): Promise<void>; update(v: unknown): Promise<void> }
interface CollRef { onSnapshot(next: (s: QuerySnap) => void, error?: (e: unknown) => void): () => void }
interface Db { doc(path: string): DocRef; collection(path: string): CollRef }
interface User { id(): Promise<string>; can?(name: string): Promise<boolean | null> }
declare global {
  interface Window { claude?: { use(name: string): Promise<unknown> } }
}

const clean = (raw: unknown): PersonDoc => {
  // Snapshots are frozen; work on a copy.
  const d = structuredClone(raw ?? {}) as Partial<PersonDoc>;
  return {
    member: d.member ?? null,
    posts: Array.isArray(d.posts) ? d.posts : [],
    replies: Array.isArray(d.replies) ? d.replies : [],
    helpful: Array.isArray(d.helpful) ? d.helpful : [],
    joined: Array.isArray(d.joined) ? d.joined : [],
    reports: Array.isArray(d.reports) ? d.reports : [],
    updatedAt: typeof d.updatedAt === "number" ? d.updatedAt : 0,
  };
};

export async function artifactBackend(): Promise<Backend | null> {
  const use = window.claude?.use;
  if (!use) return null;
  const [db, user] = (await Promise.all([use("db"), use("user")])) as [Db | null, User | null];
  if (!db || !user) return null;
  const me = await user.id();
  const canWrite = (await user.can?.("data.write")) ?? true;
  let queue = Promise.resolve();

  return {
    kind: "artifact",
    shared: true,
    me,
    canWrite: canWrite !== false,
    watch(onData, onError) {
      return db.collection("people").onSnapshot((snap) => {
        const all: Everyone = {};
        for (const d of snap.docs) all[d.id] = clean(d.data());
        onData(all);
      }, onError);
    },
    change(update) {
      // One write at a time, always built from a fresh read of this person's own document.
      const run = async () => {
        const ref = db.doc(`people/${me}`);
        const snap = await ref.get();
        // A cached "nothing here" may hide posts saved on another device: never overwrite them.
        if (!snap.exists && snap.metadata?.fromCache) throw new Error("not confirmed");
        const current = snap.exists ? clean(snap.data()) : EMPTY_PERSON;
        await ref.set({ ...update(current), updatedAt: Date.now() });
      };
      const next = queue.then(run, run);
      queue = next.catch(() => undefined);
      return next;
    },
  };
}
