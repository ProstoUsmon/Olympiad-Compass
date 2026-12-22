import type { AppState, Profile } from "@/lib/types";
import { L, type T } from "@/i18n/core";

export interface DemoProfile {
  id: string;
  label: T;
  blurb: T;
  profile: Profile;
  targets: AppState["targets"];
}

const base: Pick<Profile, "handle" | "birthMonth" | "ageAsOf" | "region" | "residency" | "girlsContests"> = {
  handle: "",
  birthMonth: null,
  ageAsOf: "2026-12-21",
  region: "",
  residency: "citizen",
  girlsContests: false,
};

export const DEMO_PROFILES: DemoProfile[] = [
  {
    id: "stem-13",
    label: L("Age 13, STEM school", "13 лет, физмат-школа", "13 yosh, aniq fanlar maktabi"),
    blurb: L("Maths and AI, with a school team", "Математика и ИИ, есть школьная команда", "Matematika va SI, maktab jamoasi bor"),
    profile: {
      ...base, name: "Timur", birthMonth: 4, age: 13, grade: 7, country: "UZ", region: "Tashkent",
      school: { name: "Specialised School for Exact Sciences (sample)", type: "specialized_stem", support: "active_team" },
      primarySubject: "mathematics", secondarySubjects: ["ai", "junior-science"], level: "olympiad_novice", weeklyHours: 9, horizon: "multi_year",
      days: { mon: "light", tue: "free", wed: "light", thu: "free", fri: "light", sat: "free", sun: "blocked" },
    },
    targets: ["math-kangaroo", "jbmo", "ijso"],
  },
  {
    id: "public-15",
    label: L("Age 15, public school", "15 лет, обычная школа", "15 yosh, oddiy maktab"),
    blurb: L("Physics, one supportive teacher", "Физика, один учитель помогает", "Fizika, bitta o‘qituvchi yordam beradi"),
    profile: {
      ...base, name: "Amina", birthMonth: 8, age: 15, grade: 9, country: "KE", region: "Nairobi", girlsContests: true,
      school: { name: "City Secondary School (sample)", type: "public_general", support: "teacher_only" },
      primarySubject: "physics", secondarySubjects: ["astronomy"], level: "olympiad_novice", weeklyHours: 7, horizon: "1_year",
      days: { mon: "free", tue: "light", wed: "free", thu: "light", fri: "blocked", sat: "free", sun: "light" },
    },
    targets: ["opho", "iaac"],
  },
  {
    id: "self-16",
    label: L("Age 16, self-study", "16 лет, самостоятельно", "16 yosh, mustaqil"),
    blurb: L("Economics and linguistics, no coach", "Экономика и лингвистика, без тренера", "Iqtisodiyot va lingvistika, murabbiysiz"),
    profile: {
      ...base, name: "Leo", birthMonth: 2, age: 16, grade: 11, country: "BR", region: "São Paulo",
      school: { name: "Home study (sample)", type: "homeschool", support: "self_study" },
      primarySubject: "economics", secondarySubjects: ["linguistics"], level: "national_contender", weeklyHours: 12, horizon: "1_year",
      days: { mon: "free", tue: "free", wed: "light", thu: "free", fri: "light", sat: "free", sun: "blocked" },
    },
    targets: ["ieo", "fee-economics", "onling"],
  },
];
