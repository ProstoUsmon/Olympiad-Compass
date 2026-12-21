"use client";
import { CircleAlert, CircleCheck, CircleSlash, Clock } from "lucide-react";
import clsx from "clsx";
import { useT } from "@/i18n/store";
import type { Flag, Match, ScorePart } from "@/lib/types";

const PART_COLOURS: Record<ScorePart["id"], string> = { age: "bg-course", level: "bg-water", school: "bg-land", region: "bg-contour" };

const FLAG_LOOK: Record<Flag["kind"], { Icon: typeof Clock; style: string }> = {
  ok: { Icon: CircleCheck, style: "text-water" },
  check: { Icon: CircleAlert, style: "text-ochre" },
  later: { Icon: Clock, style: "text-ochre" },
  stop: { Icon: CircleSlash, style: "text-stop" },
};

/** The four parts of a score side by side. The empty space is what is missing from 100. */
export function ScoreBar({ match, className }: { match: Match; className?: string }) {
  return (
    <div aria-hidden className={clsx("flex h-1.5 gap-px overflow-hidden rounded-full bg-line", match.cap && "opacity-40", className)}>
      {match.parts.map((p) => (
        <span key={p.id} className={clsx("grow-bar", PART_COLOURS[p.id])} style={{ width: `${p.score}%` }} />
      ))}
    </div>
  );
}

export function Flags({ flags }: { flags: Flag[] }) {
  return (
    <ul className="space-y-3">
      {flags.map((f, i) => {
        const { Icon, style } = FLAG_LOOK[f.kind];
        return (
          <li key={i} className="flex gap-2.5">
            <Icon aria-hidden className={clsx("mt-1 size-4 shrink-0", style)} />
            <p className="text-[0.9375rem] leading-normal">
              <span className="font-medium">{f.title}.</span> <span className="text-soft">{f.detail}</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function MatchBreakdownCard({ match, wide = false }: { match: Match; wide?: boolean }) {
  const { t } = useT();
  return (
    <div className={clsx("grid gap-x-12 gap-y-6", wide && "md:grid-cols-2")}>
      <div>
        <p className="mb-3 font-medium num">{t.cards.matchScore(match.score)}</p>
        <dl className="space-y-3">
          {match.parts.map((p) => (
            <div key={p.id}>
              <div className="flex items-baseline justify-between gap-3 text-[0.9375rem]">
                <dt>{p.label}</dt>
                <dd className="num text-soft">{p.score} / {p.max}</dd>
              </div>
              <div aria-hidden className="mt-1 h-1.5 overflow-hidden rounded-full bg-line">
                <div className={clsx("grow-bar h-full rounded-full", PART_COLOURS[p.id])} style={{ width: `${(p.score / p.max) * 100}%` }} />
              </div>
              <p className="mt-1 text-sm leading-snug text-soft">{p.reason}</p>
            </div>
          ))}
        </dl>
        {match.cap && <p className="mt-3 rounded-md bg-ochre-soft px-3 py-2 text-sm text-ochre">{match.cap.reason}</p>}
      </div>
      <div>
        <p className="mb-3 font-medium">{t.cards.whatToCheck}</p>
        <Flags flags={match.flags} />
      </div>
    </div>
  );
}
