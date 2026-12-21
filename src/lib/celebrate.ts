/**
 * A short burst of paper confetti in the subject colours, drawn on a canvas over
 * the page and removed when it has fallen. Nothing happens when the visitor asks
 * for less motion.
 */
const COLORS = ["#1d4ed8", "#f5b301", "#0e7c86", "#e11d48", "#7c3aed", "#16a34a", "#f97316", "#7aa2ff"];

export function celebrate(opts: { x?: number; y?: number; count?: number; spread?: number } = {}): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "fixed", inset: "0", width: `${w}px`, height: `${h}px`, pointerEvents: "none", zIndex: "95" });
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);
  document.body.append(canvas);

  const x0 = opts.x ?? w / 2;
  const y0 = opts.y ?? h * 0.42;
  const spread = opts.spread ?? 1;
  const parts = Array.from({ length: opts.count ?? 140 }, (_, i) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1 * spread;
    const speed = 7 + Math.random() * 9;
    return {
      x: x0, y: y0,
      vx: Math.cos(angle) * speed * (0.6 + Math.random() * 0.6),
      vy: Math.sin(angle) * speed,
      r: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.35,
      color: COLORS[i % COLORS.length]!,
      round: Math.random() < 0.3,
      flip: Math.random() * Math.PI * 2,
    };
  });

  const start = performance.now();
  const frame = (now: number) => {
    const t = (now - start) / 1000;
    ctx.clearRect(0, 0, w, h);
    let alive = 0;
    for (const p of parts) {
      p.vy += 0.32;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.flip += 0.12;
      if (p.y > h + 20) continue;
      alive++;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - 1.6) / 0.8);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(p.flip));
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      ctx.restore();
    }
    if (alive > 0 && t < 2.6) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}

/** Confetti from the middle of an element, for a button that just did something good. */
export function celebrateFrom(el: Element | null, count = 60): void {
  if (!el) return celebrate({ count });
  const r = el.getBoundingClientRect();
  celebrate({ x: r.left + r.width / 2, y: r.top + r.height / 2, count, spread: 0.8 });
}
