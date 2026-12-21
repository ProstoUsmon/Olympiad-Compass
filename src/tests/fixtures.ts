import { DEMO_PROFILES } from "@/data/demoProfiles";
import type { Profile } from "@/lib/types";

export const NOW = "2026-12-21";
export const demo = (id: string): Profile => structuredClone(DEMO_PROFILES.find((d) => d.id === id)!.profile);
export const student = (change: Partial<Profile> = {}): Profile => ({ ...demo("stem-13"), ...change });
