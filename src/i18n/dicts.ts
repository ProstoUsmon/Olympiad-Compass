/** The interface in three languages. Each section keeps its English, Russian and Uzbek side by side. */
import type { Lang } from "./core";
import core from "./sections/core";
import labels from "./sections/labels";
import engine from "./sections/engine";
import plan from "./sections/plan";
import shell from "./sections/shell";
import cards from "./sections/cards";
import explore from "./sections/explore";
import olympiad from "./sections/olympiad";
import home from "./sections/home";
import profile from "./sections/profile";
import backup from "./sections/backup";
import wizard from "./sections/wizard";
import tour from "./sections/tour";
import signup from "./sections/signup";
import calendar from "./sections/calendar";

const build = (lang: Lang) => ({
  ...core[lang],
  ...labels[lang],
  engine: engine[lang],
  planText: plan[lang],
  shell: shell[lang],
  signup: signup[lang],
  tour: tour[lang],
  calendar: calendar[lang],
  cards: cards[lang],
  explore: explore[lang],
  olympiad: olympiad[lang],
  home: home[lang],
  profile: profile[lang],
  backup: backup[lang],
  wizard: wizard[lang],
});

export type Dict = ReturnType<typeof build>;
export const DICTS: Record<Lang, Dict> = { en: build("en"), ru: build("ru"), uz: build("uz") };
export const dict = (lang: Lang): Dict => DICTS[lang];
