import type { Metadata } from "next";
import { AuditView } from "@/components/views/AuditView";

export const metadata: Metadata = { title: "Data audit", description: "Which olympiad facts have been checked, and which have not." };

export default function Page() {
  return <AuditView />;
}
