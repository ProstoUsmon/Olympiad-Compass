import type { Metadata } from "next";
import { CommunityView } from "@/components/views/CommunityView";

export const metadata: Metadata = { title: "Community" };
export default function Page() {
  return <CommunityView />;
}
