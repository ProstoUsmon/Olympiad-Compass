/** Checks on the whole data set that a single-record schema cannot make. Used by the script and the tests. */
import { SUBJECTS } from "@/data/subjects";
import { RESOURCES } from "@/data/resources";
import { CHANGELOG } from "@/data/changelog";
import { COUNTRIES } from "@/data/countries";
import { olympiadSchema, resourceSchema } from "./schemas";
import type { Olympiad } from "./types";

export interface DataIssue {
  level: "error" | "warning";
  record: string;
  message: string;
}

export function validateData(olympiads: Olympiad[], now: string): DataIssue[] {
  const issues: DataIssue[] = [];
  const error = (record: string, message: string) => issues.push({ level: "error", record, message });
  const warning = (record: string, message: string) => issues.push({ level: "warning", record, message });

  const slugs = new Set<string>();
  const resourceIds = new Set<string>();
  const countryCodes = new Set(COUNTRIES.map((c) => c.code));

  for (const r of RESOURCES) {
    const parsed = resourceSchema.safeParse(r);
    if (!parsed.success) for (const i of parsed.error.issues) error(`resource ${r.id}`, `${i.path.join(".")}: ${i.message}`);
    if (resourceIds.has(r.id)) error(`resource ${r.id}`, "duplicate id");
    resourceIds.add(r.id);
  }

  for (const o of olympiads) {
    if (slugs.has(o.slug)) error(o.slug, "duplicate slug");
    slugs.add(o.slug);
    const parsed = olympiadSchema.safeParse(o);
    if (!parsed.success) for (const i of parsed.error.issues) error(o.slug, `${i.path.join(".") || "record"}: ${i.message}`);
  }

  for (const o of olympiads) {
    for (const c of o.counterparts) if (!slugs.has(c)) error(o.slug, `counterpart "${c}" does not exist`);
    for (const r of o.prep.resources) if (!resourceIds.has(r)) error(o.slug, `resource "${r}" does not exist`);
    for (const c of o.access.countries) if (!countryCodes.has(c)) error(o.slug, `unknown country "${c}"`);

    const v = o.verification;
    const dates = [v.lastVerifiedDate, ...v.checkedClaims.map((c) => c.checkedOn), ...o.calendar.editions.map((e) => e.checkedOn)];
    for (const [i, e] of o.calendar.editions.entries()) if (e.start > e.end) error(o.slug, `edition ${i} ends before it starts`);
    for (const [field, value] of [["name", o.name], ["summary", o.summary]] as const) for (const lang of ["en", "ru", "uz"] as const) if (!value[lang].trim()) error(o.slug, `${field}.${lang} is empty`);
    for (const d of dates) if (d && d > now) error(o.slug, `check date ${d} is in the future`);
    if (v.lastVerifiedDate && Date.parse(now) - Date.parse(v.lastVerifiedDate) > 365 * 86_400_000) warning(o.slug, "verified more than a year ago");
    if (o.mode !== "online" && !o.calendar.windows.some((w) => w.kind === "final")) warning(o.slug, "no final window");
  }

  for (const s of SUBJECTS) {
    const own = olympiads.filter((o) => o.primarySubject === s.id);
    if (!own.some((o) => o.category === "global_flagship")) error(`subject ${s.id}`, "has no flagship");
    if (own.length < 2) warning(`subject ${s.id}`, "has fewer than two olympiads");
    if (new Set(s.topics.map((t) => t.id)).size !== s.topics.length) error(`subject ${s.id}`, "duplicate topic id");
  }
  for (const c of CHANGELOG) if (c.slug && !slugs.has(c.slug)) error("changelog", `unknown slug "${c.slug}"`);
  return issues;
}
