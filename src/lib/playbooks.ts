import { NATIONAL_ROUTES } from "@/data/countries";
import { pick, type Lang } from "@/i18n/core";
import { dict } from "@/i18n/dicts";
import type { Olympiad, Profile } from "./types";

export interface Checklist {
  title: string;
  items: string[];
}

/** What to do when nobody at school has done this before. */
export function soloChecklist(o: Olympiad, profile: Profile | null, lang: Lang): Checklist {
  const t = dict(lang).planText.checklist;
  const homeschool = profile?.school.type === "homeschool";
  const items: string[] = [];

  if (o.registersWith === "student") items.push(t.readRules, t.askParent, t.pastPaper);
  else {
    items.push(homeschool ? t.twoSchools : t.oneTeacher, t.onePage, o.registersWith === "national_body" ? t.writeOrganiser : t.registerEarly, t.findPeers);
    const route = profile ? NATIONAL_ROUTES[profile.country] : undefined;
    if (route) items.push(pick(route.registration, lang));
  }
  if (o.exam.weighting.some((w) => ["lab", "practical", "field", "observation"].includes(w.part))) items.push(t.lab);
  return { title: t.title, items };
}
