"use client";
import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { OLYMPIADS, flagshipFor } from "@/data/olympiads";
import { SUBJECTS, getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import type { Olympiad, SubjectId } from "@/lib/types";

const W = 840;
const H = 570;
const CX = W / 2;
const CY = H / 2;
const R = 232;
const STEP = 360 / SUBJECTS.length;

/** Two or three contests that make a sensible route in a subject: feeder, regional, flagship. */
export function courseFor(subject: SubjectId): Olympiad[] {
  const own = OLYMPIADS.filter((o) => o.primarySubject === subject && !o.eligibility.girlsOnly);
  const open = (o: Olympiad) => (o.access.scope === "global" ? 0 : 1);
  const feeder = own.filter((o) => o.category === "feeder").sort((a, b) => open(a) - open(b))[0];
  const middle = own.find((o) => o.category === "regional_major") ?? own.find((o) => o.category === "prestigious_invitational");
  return [feeder, middle, flagshipFor(subject)].filter((o): o is Olympiad => o !== undefined);
}

/** One wobbly closed contour line. Fixed numbers, so server and browser draw the same thing. */
function contour(x: number, y: number, r: number, phase: number): string {
  const points = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const k = r * (1 + 0.16 * Math.sin(2 * a + phase) + 0.07 * Math.sin(3 * a - phase * 1.7) + 0.03 * Math.sin(5 * a + phase));
    return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

const HILLS = [
  { x: 285, y: 205, sizes: [18, 40, 64, 90, 118, 148, 182], phase: 0.6 },
  { x: 470, y: 385, sizes: [16, 36, 58, 82, 108, 136], phase: 2.4 },
];

export function CompassDial({ initial }: { initial: SubjectId }) {
  const { t, lang } = useT();
  const [subject, setSubject] = useState<SubjectId>(initial);
  const [angle, setAngle] = useState(() => SUBJECTS.findIndex((s) => s.id === initial) * STEP);
  const course = courseFor(subject);

  const select = (id: SubjectId, i: number) => {
    setSubject(id);
    // Turn the short way round.
    setAngle((from) => from + ((((i * STEP - from) % 360) + 540) % 360) - 180);
  };

  const stops = course.map((o, i) => ({ o, r: i === course.length - 1 ? R - 22 : course.length === 2 ? 112 : 78 + i * 68 }));

  return (
    <div className="overflow-x-clip">
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="block w-full max-sm:-ml-[36%] max-sm:w-[172%] max-sm:max-w-none">
          <defs>
            <clipPath id="map-disc"><circle cx={CX} cy={CY} r={R} /></clipPath>
          </defs>
          <g clipPath="url(#map-disc)">
            <rect width={W} height={H} className="fill-land-soft" />
            <path d={contour(520, 170, 120, 1.2)} className="fill-map" />
            <path d={contour(230, 440, 130, 4.1)} className="fill-map" />
            <path d={contour(445, 330, 78, 0.4)} className="fill-paper" />
            <path d={contour(300, 250, 96, 3.2)} className="fill-paper" />
            <path d="M120 360C210 330 232 392 300 396S400 500 470 520l20 70" className="fill-none stroke-water" strokeWidth="5" opacity="0.75" />
            <path d={contour(300, 398, 25, 5.2)} className="fill-water" opacity="0.75" />
            {[150, 290, 430, 570].map((x) => <path key={x} d={`M${x} 0V${H}`} className="stroke-water" strokeWidth="1" opacity="0.45" />)}
            {HILLS.flatMap((h) => h.sizes.map((r, i) => (
              <path key={`${h.x}-${r}`} d={contour(h.x, h.y, r, h.phase + i * 0.06)} className="contour-draw fill-none stroke-contour" strokeWidth={i % 5 === 4 ? 2.2 : 1.1} style={{ animationDelay: `${i * 110}ms` }} />
            )))}
          </g>
          <circle cx={CX} cy={CY} r={R} className="fill-none stroke-ink" strokeWidth="2" />
          {Array.from({ length: SUBJECTS.length * 4 }, (_, i) => {
            const major = i % 4 === 0;
            return <path key={i} d={`M${CX} ${CY - R}v${major ? -13 : -6}`} transform={`rotate(${(i * STEP) / 4} ${CX} ${CY})`} className="stroke-ink" strokeWidth={major ? 2.2 : 1} />;
          })}

          <g className="needle" style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${CX}px ${CY}px` }}>
            <g className="fill-none stroke-course" strokeWidth="3.5">
              <path d={`M${CX} ${CY - 20}l17 30h-34Z`} strokeLinejoin="round" />
              {stops.map(({ r }, i) => {
                const from = i === 0 ? 20 : stops[i - 1]!.r + 15;
                return <path key={r} d={`M${CX} ${CY - from}V${CY - r + 15}`} />;
              })}
              {stops.map(({ o, r }, i) => (
                <g key={o.slug}>
                  <circle cx={CX} cy={CY - r} r="15" />
                  {i === stops.length - 1 && <circle cx={CX} cy={CY - r} r="9" />}
                </g>
              ))}
            </g>
            {stops.map(({ o, r }) => {
              // Labels sit on the side facing the middle of the map, and stay upright as the route turns.
              const turned = ((angle % 360) + 360) % 360;
              const left = turned < 180;
              return (
                <g key={o.slug} className="needle" style={{ transform: `rotate(${-angle}deg)`, transformOrigin: `${CX}px ${CY - r}px` }}>
                  <text
                    x={CX + (left ? -23 : 23)} y={CY - r + 6} textAnchor={left ? "end" : "start"}
                    className="fill-course stroke-paper font-sans text-[19px] font-semibold" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke"
                  >
                    {o.shortName}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        <div role="group" aria-label={t.home.pickSubject} className="mt-5 flex flex-wrap gap-2 sm:mt-0 sm:contents">
          {SUBJECTS.map((s, i) => {
            const a = (i * STEP * Math.PI) / 180;
            const x = CX + (R + 18) * Math.sin(a);
            const y = CY - (R + 18) * Math.cos(a);
            const on = s.id === subject;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => select(s.id, i)}
                style={{
                  left: `${((x / W) * 100).toFixed(2)}%`,
                  top: `${((y / H) * 100).toFixed(2)}%`,
                  ["--shift" as string]: `${Math.sin(a) > 0.05 ? 0 : Math.sin(a) < -0.05 ? -100 : -50}% ${(-50 - 50 * Math.cos(a)).toFixed(1)}%`,
                }}
                className={clsx(
                  "min-h-10 rounded-full border px-3 text-[0.9375rem] sm:absolute sm:min-h-8 sm:border-transparent sm:px-2 sm:whitespace-nowrap sm:[translate:var(--shift)]",
                  on ? "border-course bg-course font-semibold text-course-ink" : "border-line-strong hover:text-course hover:underline",
                )}
              >
                {pick(s.short, lang)}
              </button>
            );
          })}
        </div>
      </div>

      <p aria-live="polite" className="mt-5 text-center text-soft">
        {pick(getSubject(subject).name, lang)}:{" "}
        {course.map((o, i) => (
          <span key={o.slug}>
            {i > 0 && t.home.then}
            <Link href={`/olympiad/${o.slug}`} className="link">{o.shortName}</Link>
          </span>
        ))}
      </p>
    </div>
  );
}
