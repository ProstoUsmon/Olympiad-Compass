"use client";
import { useEffect, useRef } from "react";
import clsx from "clsx";
import { SUBJECT_STAR, starLines, starPoints, toPath } from "@/lib/girih";
import type { SubjectId } from "@/lib/types";

/** A subject's star. Its layers turn against each other when the thing around it (.group) is hovered. */
export function Rosette({ subject, className, slow = false, draw = false }: { subject?: SubjectId; className?: string; slow?: boolean; draw?: boolean }) {
  const [n, jump] = subject ? SUBJECT_STAR[subject] : ([8, 3] as const);
  return (
    <svg aria-hidden viewBox="-52 -52 104 104" className={clsx("rosette", slow && "slow", draw && "draw", className)}>
      <g className="r-out">
        <path pathLength={100} d={toPath(starPoints(n, 49, 1.02, -Math.PI / 2))} fill="none" stroke="currentColor" strokeWidth="1.4" />
      </g>
      <g className="r-mid">
        <path pathLength={100} d={starLines(n, jump, 44)} fill="none" stroke="currentColor" strokeWidth="1.4" />
      </g>
      <g className="r-in">
        <path d={toPath(starPoints(n, 15, 0.95, -Math.PI / 2))} fill="var(--spark)" />
      </g>
    </svg>
  );
}

const BASE = "#1733c4";
const STAR = "#2846e2";
const CROSS = "#16b3aa";
const LIT = "#ffb71b";

/** 0 to 1 between two hex colours. */
function mix(a: string, b: string, k: number): string {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k)).join(" ")})`;
}

/**
 * The living wall: octagons and squares (the 4.8.8 tiling) with a Hankin star in each.
 * Stars open near the pointer and close again behind it. A press sends a ring through the pattern.
 */
export function GirihWall({ className, cell = 92 }: { className?: string; cell?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, frame = 0, visible = true, last = 0;
    const born = performance.now();
    const mouse = { x: -999, y: -999, on: 0, want: 0 };
    let rings: { x: number; y: number; at: number }[] = [];
    // One eased value per tile, so stars close slowly after the pointer has gone.
    let heat = new Float32Array(0);

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      heat = new Float32Array((Math.ceil(w / cell) + 2) * (Math.ceil(h / cell) + 2) * 2);
      paint(performance.now());
    };

    const star = (n: number, x: number, y: number, apothem: number, angle: number, turn: number, fill: string) => {
      const pts = starPoints(n, apothem, angle, turn);
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(x + px, y + py) : ctx.moveTo(x + px, y + py)));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.stroke();
    };

    const paint = (now: number) => {
      const age = still ? 99 : (now - born) / 1000;
      ctx.fillStyle = BASE;
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 1.5;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#fff";
      const oct = cell / 2;
      const sq = (cell * (Math.SQRT2 - 1)) / 2;
      const reach = cell * 2.6;
      let i = 0;
      const tile = (n: number, x: number, y: number, apothem: number, turn: number) => {
        const d = Math.hypot(x - mouse.x, y - mouse.y);
        let want = mouse.on * Math.max(0, 1 - d / reach);
        for (const r of rings) {
          const gap = Math.abs(Math.hypot(x - r.x, y - r.y) - (now - r.at) * 0.55);
          want = Math.max(want, Math.max(0, 1 - gap / (cell * 1.1)) * Math.max(0, 1 - (now - r.at) / 1700));
        }
        heat[i]! += (want - heat[i]!) * (want > heat[i]! ? 0.22 : 0.045);
        const k = still ? 0 : heat[i]!;
        i++;
        // The first second: the pattern opens from the lower left corner.
        const open = Math.min(1, Math.max(0, age * 1.5 - (x + (h - y)) / (w + h) * 1.1));
        const eased = 1 - (1 - open) ** 3;
        const breathe = still ? 0 : Math.sin(now / 2100 + x * 0.009 - y * 0.012) * 0.07;
        const angle = 0.06 + eased * (0.9 + breathe) + k * 0.46;
        star(n, x, y, apothem, angle, turn, n === 8 ? mix(STAR, LIT, k) : mix(CROSS, "#ffffff", k * 0.9));
        if (n === 8) star(8, x, y, apothem * (0.3 + 0.14 * k) * eased, 0.95, turn + Math.PI / 8 + k * 0.8, k > 0.02 ? mix(BASE, "#0b1550", k) : BASE);
      };
      for (let y = 0; y <= h + cell; y += cell) for (let x = 0; x <= w + cell; x += cell) {
        tile(8, x, y, oct, 0);
        tile(4, x + cell / 2, y + cell / 2, sq, Math.PI / 4);
      }
    };

    const loop = (now: number) => {
      frame = 0;
      if (!visible) return;
      // 40 frames a second is smooth here and kind to laptop batteries.
      if (now - last > 24) {
        last = now;
        mouse.on += (mouse.want - mouse.on) * 0.12;
        rings = rings.filter((r) => now - r.at < 1700);
        paint(now);
      }
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!still && !frame && visible) frame = requestAnimationFrame(loop);
    };

    const place = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      // The pattern also feels a pointer that is close to its edge.
      mouse.want = mouse.x > -120 && mouse.y > -120 && mouse.x < r.width + 120 && mouse.y < r.height + 120 ? 1 : 0;
    };
    const press = (e: PointerEvent) => {
      place(e);
      rings.push({ x: mouse.x, y: mouse.y, at: performance.now() });
      if (e.pointerType !== "mouse") mouse.want = 0;
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry!.isIntersecting;
      start();
    });
    const resized = new ResizeObserver(size);
    resized.observe(el);
    seen.observe(el);
    if (!still) {
      window.addEventListener("pointermove", place, { passive: true });
      el.addEventListener("pointerdown", press);
    }
    start();
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      window.removeEventListener("pointermove", place);
      el.removeEventListener("pointerdown", press);
    };
  }, [cell]);
  return <canvas ref={canvas} aria-hidden className={clsx("block size-full bg-[#1733c4]", className)} />;
}
