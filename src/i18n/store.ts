"use client";
/** The chosen language, kept in the browser and shared by every component. */
import { useSyncExternalStore } from "react";
import { detectLang, type Lang } from "./core";
import { DICTS } from "./dicts";

export const LANG_KEY = "olympiad-compass:lang";
const listeners = new Set<() => void>();
let current: Lang | null = null;

function read(): Lang {
  if (current) return current;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(LANG_KEY);
  } catch {
    /* storage is switched off */
  }
  current = detectLang(saved, typeof navigator === "undefined" ? [] : navigator.languages ?? [navigator.language]);
  return current;
}

export function setLang(lang: Lang) {
  current = lang;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* the choice lasts until the tab closes */
  }
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The pre-rendered page is English. The visitor's language takes over right after. */
export const useLang = (): Lang => useSyncExternalStore(subscribe, read, () => "en");

export function useT() {
  const lang = useLang();
  return { lang, t: DICTS[lang] };
}
