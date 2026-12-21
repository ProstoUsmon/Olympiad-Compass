"use client";
import { useMemo, useSyncExternalStore } from "react";
import { getOlympiad } from "@/data/olympiads";
import { EMPTY_STATE, store } from "./storage";
import { today } from "./dates";
import type { AppState, Olympiad } from "./types";

const noop = () => () => {};

/** False while the static page is still being brought to life, so server and browser agree on the first paint. */
export const useReady = () => useSyncExternalStore(noop, () => true, () => false);

/** The visitor's date. The pre-rendered page uses a fixed one. */
export const useToday = () => useSyncExternalStore(noop, () => today(), () => "2026-12-21");

export function useAppState(): AppState {
  return useSyncExternalStore(store.subscribe, store.get, () => EMPTY_STATE);
}

export const useSaveFailed = () => useSyncExternalStore(store.subscribe, store.saveFailed, () => false);

export function useTargets(): Olympiad[] {
  const { targets } = useAppState();
  return useMemo(() => targets.map(getOlympiad).filter((o): o is Olympiad => o !== undefined), [targets]);
}

const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export const actions = {
  toggleTarget: (slug: string) =>
    store.set((s) => ({
      ...s,
      targets: !s.targets.includes(slug) && s.targets.length >= 12 ? s.targets : toggle(s.targets, slug),
      planStart: s.planStart ?? today(),
    })),
  toggleCompare: (slug: string) =>
    store.set((s) => ({ ...s, compare: s.compare.includes(slug) ? s.compare.filter((x) => x !== slug) : [...s.compare, slug].slice(-3) })),
  toggleTopic: (id: string) => store.set((s) => ({ ...s, topicsDone: toggle(s.topicsDone, id) })),
  toggleMilestone: (id: string) => store.set((s) => ({ ...s, milestonesDone: toggle(s.milestonesDone, id) })),
};

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
