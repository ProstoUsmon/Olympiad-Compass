"use client";
import { CircleAlert, CircleCheck, CircleDashed } from "lucide-react";
import clsx from "clsx";
import { useT } from "@/i18n/store";
import { formatDate } from "@/i18n/format";
import type { Olympiad } from "@/lib/types";

const looks = {
  verified: { Icon: CircleCheck, style: "text-water" },
  needs_review: { Icon: CircleAlert, style: "text-ochre" },
  unverified_template: { Icon: CircleDashed, style: "text-soft" },
} as const;

export function VerificationBadge({ verification, showDate = false, compact = false }: { verification: Olympiad["verification"]; showDate?: boolean; compact?: boolean }) {
  const { t, lang } = useT();
  const { Icon, style } = looks[verification.status];
  const { label, hint } = t.status[verification.status];
  return (
    <span className={clsx("inline-flex items-center gap-1.5 text-sm font-medium", style)} title={hint}>
      <Icon aria-hidden className="size-4 shrink-0" />
      <span className={clsx(compact && "sr-only")}>{label}</span>
      {showDate && verification.lastVerifiedDate && <span className="font-normal text-soft">{formatDate(verification.lastVerifiedDate, lang)}</span>}
    </span>
  );
}
