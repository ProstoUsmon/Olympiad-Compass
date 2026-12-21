/** Explore remembers its view and filters for the tab, so a return trip lands in the same place. */
export const EXPLORE_KEY = "olympiad-compass:explore";

/** Open Explore on "for me" next time, keeping any filters. Used after picking a profile. */
export function showMatchesNext(): void {
  try {
    const saved = JSON.parse(sessionStorage.getItem(EXPLORE_KEY) ?? "null") as { view?: string } | null;
    sessionStorage.setItem(EXPLORE_KEY, JSON.stringify({ ...(saved ?? {}), view: "mine" }));
  } catch {
    /* Explore opens on the full list instead */
  }
}
