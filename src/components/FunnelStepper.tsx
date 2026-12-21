"use client";
import clsx from "clsx";
import { useT } from "@/i18n/store";
import { funnelSteps } from "@/lib/describe";
import type { Olympiad } from "@/lib/types";

/**
 * The selection route, drawn as an orienteering course: a triangle where you
 * start, a circle at each control, and a double circle at the finish.
 */
export function FunnelStepper({ olympiad }: { olympiad: Olympiad }) {
  const { lang } = useT();
  const steps = funnelSteps(olympiad, lang);
  return (
    <ol className="flex flex-col md:flex-row">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={i} className="relative flex flex-1 gap-4 pb-6 last:pb-0 md:flex-col md:gap-3 md:pr-5 md:pb-0">
            {!last && <span aria-hidden className="route-seg absolute top-9 bottom-0 left-[17px] w-0.5 bg-course md:top-[17px] md:right-0 md:bottom-auto md:left-9 md:h-0.5 md:w-auto" style={{ animationDelay: `${i * 160}ms` }} />}
            <Marker kind={i === 0 ? "start" : last ? "finish" : "control"} />
            <div>
              <p className={clsx("font-semibold", last && "text-course")}>{step.stage}</p>
              <p className="mt-0.5 text-[0.9375rem] leading-normal text-soft">{step.detail}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Marker({ kind }: { kind: "start" | "control" | "finish" }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden className="size-9 shrink-0 fill-paper stroke-course" strokeWidth="2.25">
      {kind === "start" && <path d="M18 3.5 33 30H3Z" strokeLinejoin="round" />}
      {kind !== "start" && <circle cx="18" cy="18" r="15.5" />}
      {kind === "finish" && <circle cx="18" cy="18" r="10" />}
    </svg>
  );
}
