import { useEffect, useRef } from 'react';

const COLORS = ['#8b5cf6', '#a78bfa', '#d8b4fe', '#f5b8d6', '#f4ce8a', '#86d7b0'];

/** Confete leve em canvas. Desligado quando a pessoa prefere menos movimento (PRD §20). */
export function Confetti({ pieces = 140, durationMs = 3500 }: { pieces?: number; durationMs?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext?.('2d');
    if (!canvas || !ctx) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const resize = () => {
      canvas.width = canvas.clientWidth * devicePixelRatio;
      canvas.height = canvas.clientHeight * devicePixelRatio;
    };
    resize();
    const w = () => canvas.width;
    const h = () => canvas.height;
    const parts = Array.from({ length: pieces }, () => ({
      x: Math.random() * w(),
      y: -Math.random() * h() * 0.6,
      vx: (Math.random() - 0.5) * 2.4 * devicePixelRatio,
      vy: (2 + Math.random() * 3) * devicePixelRatio,
      size: (5 + Math.random() * 6) * devicePixelRatio,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]!,
      heart: Math.random() < 0.18,
    }));

    const started = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const t = now - started;
      ctx.clearRect(0, 0, w(), h());
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - durationMs * 0.7) / (durationMs * 0.3));
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.heart) {
          ctx.font = `${p.size * 1.6}px sans-serif`;
          ctx.fillText('♥', 0, 0);
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }
      if (t < durationMs) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [pieces, durationMs]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
