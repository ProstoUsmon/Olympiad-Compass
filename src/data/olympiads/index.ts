import type { Olympiad, SubjectId } from "@/lib/types";
import { mathematics } from "./mathematics";
import { physics } from "./physics";
import { chemistry } from "./chemistry";
import { informatics } from "./informatics";
import { biology } from "./biology";
import { astronomy } from "./astronomy";
import { juniorScience } from "./junior-science";
import { earthScience } from "./earth-science";
import { ai } from "./ai";
import { philosophy } from "./philosophy";
import { geography } from "./geography";
import { linguistics } from "./linguistics";
import { economics } from "./economics";
import { multi } from "./multi";

export const OLYMPIADS: Olympiad[] = [
  ...mathematics,
  ...physics,
  ...chemistry,
  ...informatics,
  ...biology,
  ...astronomy,
  ...juniorScience,
  ...earthScience,
  ...ai,
  ...philosophy,
  ...geography,
  ...linguistics,
  ...economics,
  ...multi,
];

const bySlug = new Map(OLYMPIADS.map((o) => [o.slug, o]));

export const getOlympiad = (slug: string): Olympiad | undefined => bySlug.get(slug);

export const forSubject = (subject: SubjectId): Olympiad[] => OLYMPIADS.filter((o) => o.subjects.includes(subject));

export const flagshipFor = (subject: SubjectId): Olympiad | undefined =>
  OLYMPIADS.find((o) => o.primarySubject === subject && o.category === "global_flagship");
