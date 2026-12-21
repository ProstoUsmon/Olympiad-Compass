/** Calendar files (RFC 5545). Usual seasons are marked as such and never look like confirmed dates. */
import type { Milestone } from "./planGenerator";
import type { Olympiad } from "./types";
import { getOlympiad } from "@/data/olympiads";
import { upcomingEditions } from "./calendar";
import { addDays } from "./dates";
import { dict } from "@/i18n/dicts";
import type { Lang } from "@/i18n/core";

const escape = (text: string) => text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Lines may hold 75 bytes. Longer ones continue after CRLF and a space. Never cuts a character in half. */
export function fold(line: string): string {
  const bytes = new TextEncoder();
  const lines: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const n = bytes.encode(char).length;
    if (size + n > (lines.length === 0 ? 75 : 74)) {
      lines.push(current);
      current = "";
      size = 0;
    }
    current += char;
    size += n;
  }
  lines.push(current);
  return lines.join("\r\n ");
}

const compact = (date: string) => date.replace(/-/g, "");

export function buildIcs(milestones: Milestone[], stamp: Date, lang: Lang = "en"): string {
  const t = dict(lang);
  const PREFIX = { official: "", reported: t.planText.ics.reported, usual: t.planText.ics.usual } as const;
  const dtstamp = stamp.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Olympiad Compass//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Olympiad Compass"];

  for (const m of milestones) {
    const olympiad = m.slug ? getOlympiad(m.slug) : undefined;
    const edition = olympiad?.calendar.editions.find((e) => m.id === `${olympiad.slug}:${e.start}`);
    const end = addDays(edition?.end ?? m.date, 1);
    const url = edition?.sourceUrl ?? olympiad?.website ?? olympiad?.verification.sourceUrl;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${m.id.replace(/[^a-z0-9:-]+/gi, "-")}@olympiad-compass`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${compact(m.date)}`,
      `DTEND;VALUE=DATE:${compact(end)}`,
      `SUMMARY:${escape(PREFIX[m.certainty] + m.title)}`,
      `DESCRIPTION:${escape(`${m.detail}\n${t.app.disclaimer}`)}`,
      ...(url ? [`URL:${url}`] : []),
      `STATUS:${m.certainty === "official" ? "CONFIRMED" : "TENTATIVE"}`,
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escape(m.title)}`,
      "TRIGGER:-P7D",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

export const hasOfficialDate = (o: Olympiad, now: string) => upcomingEditions(o, now).some((e) => e.confidence === "official");
