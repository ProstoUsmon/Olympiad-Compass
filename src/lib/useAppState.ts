"use client";
import { useMemo, useSyncExternalStore } from "react";
import { getOlympiad } from "@/data/olympiads";
import { EMPTY_STATE, store } from "./storage";
import { today } from "./dates";
import type { AppState, Olympiad, Task } from "./types";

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

function editDay(date: string, change: (list: Task[]) => Task[]) {
  store.set((s) => {
    const days = { ...s.days, [date]: change(s.days[date] ?? []) };
    if (days[date]!.length === 0) delete days[date];
    return { ...s, days };
  });
}

export const actions = {
  toggleTarget: (slug: string) =>
    store.set((s) => ({
      ...s,
      targets: !s.targets.includes(slug) && s.targets.length >= 12 ? s.targets : toggle(s.targets, slug),
      planStart: s.planStart ?? today(),
    })),
  toggleTopic: (id: string) => store.set((s) => ({ ...s, topicsDone: toggle(s.topicsDone, id) })),
  toggleMilestone: (id: string) => store.set((s) => ({ ...s, milestonesDone: toggle(s.milestonesDone, id) })),
  /** The daily plan: every date keeps its own list. */
  addTask: (date: string, text: string) => editDay(date, (list) => (text.trim() && list.length < 30 ? [...list, { id: newId(), text: text.trim().slice(0, 200), done: false }] : list)),
  toggleTask: (date: string, id: string) => editDay(date, (list) => list.map((x) => (x.id === id ? { ...x, done: !x.done } : x))),
  removeTask: (date: string, id: string) => editDay(date, (list) => list.filter((x) => x.id !== id)),
};

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
