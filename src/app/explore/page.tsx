import type { Metadata } from "next";
import { ExploreView } from "@/components/views/ExploreView";

export const metadata: Metadata = { title: "Explore", description: "Every olympiad in 13 subjects, scored for your age, level, school and country." };

export default function Page() {
  return <ExploreView />;
}
