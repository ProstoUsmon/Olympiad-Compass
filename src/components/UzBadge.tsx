"use client";
import { uzAccess } from "@/data/olympiads/uzbekistan";
import { useT } from "@/i18n/store";
import type { Olympiad } from "@/lib/types";
import { Tag } from "./ui";

/** How a student from Uzbekistan can take part. */
export function UzBadge({ o }: { o: Olympiad }) {
  const { t } = useT();
  const kind = uzAccess(o);
  return <span title={t.calendar.uzHint[kind]}><Tag tone={kind === "possible" ? "ochre" : "water"}>{t.calendar.uz[kind]}</Tag></span>;
}
