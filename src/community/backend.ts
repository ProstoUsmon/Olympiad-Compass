"use client";
import { artifactBackend } from "./artifact";
import { localBackend } from "./local";
import type { Backend } from "./types";

let chosen: Promise<Backend> | null = null;

/** Shared when the page runs as a Claude artifact; on this device only everywhere else. */
export function getBackend(): Promise<Backend> {
  if (!chosen) {
    chosen = (async () => {
      if (typeof window !== "undefined" && window.claude?.use) {
        try {
          const shared = await Promise.race([artifactBackend(), new Promise<null>((done) => setTimeout(() => done(null), 12_000))]);
          if (shared) return shared;
        } catch {
          /* fall back to this device */
        }
      }
      return localBackend();
    })();
  }
  return chosen;
}
