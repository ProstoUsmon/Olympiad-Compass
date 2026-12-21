import type { Metadata } from "next";
import { CompareView } from "@/components/views/CompareView";

export const metadata: Metadata = { title: "Compare", description: "Up to three olympiads side by side." };

export default function Page() {
  return <CompareView />;
}
