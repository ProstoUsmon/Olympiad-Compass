import type { Lang } from "@/i18n/core";
import type { SubjectId } from "@/lib/types";

export const POST_KINDS = ["question", "group", "resource", "story"] as const;
export type PostKind = (typeof POST_KINDS)[number];

export interface Post {
  id: string;
  kind: PostKind;
  subject: SubjectId | null;
  title: string;
  body: string;
  url: string | null;
  lang: Lang;
  name: string;
  color: number;
  createdAt: number;
}

export interface Reply {
  id: string;
  postId: string;
  body: string;
  name: string;
  color: number;
  createdAt: number;
}

/** What a student chooses to show in the members list. Never a photo or contact details. */
export interface MemberCard {
  name: string;
  username: string;
  color: number;
  city: string;
  country: string;
  subjects: SubjectId[];
  bio: string;
  level: string;
}

/** Everything one person has written. One document each, so nobody can change another's words. */
export interface PersonDoc {
  member: MemberCard | null;
  posts: Post[];
  replies: Reply[];
  helpful: string[];
  joined: string[];
  reports: { postId: string; reason: string; at: number }[];
  updatedAt: number;
}

export const EMPTY_PERSON: PersonDoc = { member: null, posts: [], replies: [], helpful: [], joined: [], reports: [], updatedAt: 0 };

/** A whole community read: every person's document, keyed by their id. */
export type Everyone = Record<string, PersonDoc>;

export interface Backend {
  kind: "local" | "artifact";
  /** True when other people see what is written here. */
  shared: boolean;
  me: string;
  canWrite: boolean;
  /** Calls back with every person's document whenever anything changes. */
  watch(onData: (all: Everyone) => void, onError: (e: unknown) => void): () => void;
  /** Applies a change to this person's own document. */
  change(update: (mine: PersonDoc) => PersonDoc): Promise<void>;
}

/** Each person's posts and replies live in one shared document, which holds at most 256 KiB. */
export const LIMITS = { title: 120, body: 2000, reply: 1000, posts: 20, replies: 60 } as const;
