import type { Metadata } from "next";
import { OnboardingView } from "@/components/views/OnboardingView";

export const metadata: Metadata = { title: "Profile", description: "Set up your student profile. It stays in your browser." };

export default function Page() {
  return <OnboardingView />;
}
