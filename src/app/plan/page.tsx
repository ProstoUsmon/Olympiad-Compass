import type { Metadata } from "next";
import { PlanView } from "@/components/views/PlanView";

export const metadata: Metadata = { title: "Plan", description: "A study plan that fits your free days, with a tracker and an error log." };

export default function Page() {
  return <PlanView />;
}
