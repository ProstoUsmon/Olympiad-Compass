import type { About, Profile } from "./types";

/** How much of the profile is filled in, 0 to 100. Only things that help matching or the community count. */
export function completeness(profile: Profile | null, about: About): number {
  if (!profile) return 0;
  const checks = [
    true, // name, age, school, subjects: the wizard requires them
    profile.birthMonth !== null,
    profile.region.trim() !== "",
    profile.secondarySubjects.length > 0,
    about.photo !== null,
    about.username !== "",
    about.bio.trim().length >= 20,
    about.spoken.length > 0,
    about.interests.length > 0,
    about.goal.trim() !== "",
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
