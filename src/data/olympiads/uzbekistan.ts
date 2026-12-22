import type { Olympiad } from "@/lib/types";

/**
 * Can a student from Uzbekistan take part? The list in the app only holds olympiads where the answer is yes
 * or where any country may send a team.
 *
 * - official: on the state list of recognised olympiads (Cabinet of Ministers resolution 562, annex 2)
 * - joined:   a team or students from Uzbekistan have taken part
 * - open:     students or schools anywhere can register themselves
 * - possible: open to any country, but no team from Uzbekistan was confirmed
 */
export type UzAccess = "official" | "joined" | "open" | "possible";

export const UZ_LIST_URL = "https://lex.uz/uz/docs/-5621189";

const OFFICIAL = [
  "imo", "ipho", "icho", "ibo", "ioi", "igeo", "ieo", "iao", "izho", "caucasus", "bmo", "jbmo",
  "international-mathematics-competition", "mendeleev-olympiad", "ijso", "apho", "eupho", "apio",
  "biruni-chemistry", "khimio", "egoi", "egmo", "apmo",
];
const JOINED = ["ioai", "iol", "imas", "owao", "tasimo"];

/** Left out: closed to Uzbekistan, by invitation only, or no way in from Uzbekistan was found. */
export const EXCLUDED: ReadonlySet<string> = new Set([
  "rmm", // by invitation only
  "eoes", // European countries only
  "usaaao", "useso-open", "naclo", // United States and Canada
  "british-biology-olympiad", "uklo", // United Kingdom
  "baltic-sea-philosophy", // countries around the Baltic Sea
  "ejoi", // European; guests pay per team and none from Uzbekistan was found
  "amc", // needs a test centre
  "metropolises", // cities are invited
  "aplo", "apoai", "iypt", "iiot", "ethics-olympiad", // no team or entry route from Uzbekistan was found
]);

export function uzAccess(o: Olympiad): UzAccess {
  if (OFFICIAL.includes(o.slug)) return "official";
  if (JOINED.includes(o.slug)) return "joined";
  return o.registersWith === "national_body" ? "possible" : "open";
}
