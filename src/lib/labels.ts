/** Fixed orders and numbers. The words for them live in the dictionaries (src/i18n). */
import type { Bucket, Category, DayKey, Horizon, Level } from "./types";

export const LEVEL_ORDER: Level[] = ["foundation", "olympiad_novice", "national_contender", "international_track"];
export const HORIZON_WEEKS: Record<Horizon, number> = { "6_months": 26, "1_year": 52, multi_year: 104 };
export const DAY_KEYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const CATEGORY_ORDER: Category[] = ["global_flagship", "regional_major", "prestigious_invitational", "feeder"];
export const BUCKET_ORDER: Bucket[] = ["eligible_now", "feeders", "stretch", "flagship", "closed"];
