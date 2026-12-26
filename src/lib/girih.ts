import type { SubjectId } from "./types";

/**
 * Girih: the star patterns on the tiles of Samarkand and Bukhara, drawn with a compass and a straight edge.
 *
 * Hankin's method: from the middle of every edge of a polygon, two lines leave at the same angle. Where the
 * lines from neighbouring edges meet they make a star. The pattern always joins up at the edge midpoints, so
 * every tile can open or close on its own, and that is what the moving pattern does.
 */
export function starPoints(n: number, apothem: number, angle: number, turn = 0): [number, number][] {
  const half = Math.PI / n;
  const tan = Math.tan(half);
  const run = (apothem * tan) / (Math.cos(angle) + tan * Math.sin(angle));
  const inner = Math.hypot(apothem - run * Math.sin(angle), run * Math.cos(angle));
  return Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 === 0 ? apothem : inner;
    return [r * Math.cos(turn + i * half), r * Math.sin(turn + i * half)];
  });
}

/* Rounded, because the server and the browser can differ in the last digits of sin and cos. */
const f = (x: number) => (Math.round(x * 100) / 100).toString();
export const toPath = (points: [number, number][], cx = 0, cy = 0) => `M${points.map(([x, y]) => `${f(cx + x)} ${f(cy + y)}`).join("L")}Z`;

/** Every subject has its own star: how many points it has, and how many points each line jumps. */
export const SUBJECT_STAR: Record<SubjectId, [points: number, jump: number]> = {
  mathematics: [8, 3], physics: [10, 3], chemistry: [6, 2], informatics: [16, 6], biology: [9, 4], astronomy: [12, 5], "junior-science": [7, 2],
  "earth-science": [12, 4], ai: [14, 5], philosophy: [5, 2], geography: [10, 4], linguistics: [9, 2], economics: [7, 3],
};

/** The lines of a star polygon {n/k}, as one path. */
export function starLines(n: number, jump: number, r: number): string {
  const at = (i: number) => {
    const a = -Math.PI / 2 + ((i % n) * 2 * Math.PI) / n;
    return `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`;
  };
  return Array.from({ length: n }, (_, i) => `M${at(i)}L${at(i + jump)}`).join("");
}
