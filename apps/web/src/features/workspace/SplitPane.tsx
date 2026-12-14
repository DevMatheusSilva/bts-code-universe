import { useCallback, useRef, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'bts:split';
const MIN = 28;
const MAX = 65;

function initial(): number {
  const saved = Number(localStorage.getItem(STORAGE_KEY));
  return saved >= MIN && saved <= MAX ? saved : 42;
}

/**
 * Divisão redimensionável (desktop): arraste o divisor ou use as setas do teclado.
 * Em telas menores os painéis ficam empilhados.
 */
export function SplitPane({ left, right }: { left: ReactNode; right: ReactNode }) {
  const [pct, setPct] = useState(initial);
  const container = useRef<HTMLDivElement>(null);

  const commit = useCallback((value: number) => {
    const clamped = Math.min(MAX, Math.max(MIN, value));
    setPct(clamped);
    localStorage.setItem(STORAGE_KEY, String(Math.round(clamped)));
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const el = container.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const move = (ev: PointerEvent) => commit(((ev.clientX - rect.left) / rect.width) * 100);
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      document.body.style.removeProperty('cursor');
      document.body.style.removeProperty('user-select');
    };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <div ref={container} className="flex flex-col gap-3 lg:h-full lg:min-h-0 lg:flex-row lg:gap-0" style={{ '--left': `${pct}%` } as React.CSSProperties}>
      <div className="card min-h-0 overflow-hidden lg:w-[var(--left)] lg:shrink-0">{left}</div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Redimensionar painéis"
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={Math.round(pct)}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') commit(pct - 2);
          if (e.key === 'ArrowRight') commit(pct + 2);
        }}
        className="group hidden w-3 shrink-0 cursor-col-resize items-center justify-center lg:flex"
      >
        <span className="h-12 w-1 rounded-full bg-line transition-colors group-hover:bg-secondary group-focus-visible:bg-secondary" />
      </div>
      <div className="min-h-0 min-w-0 flex-1">{right}</div>
    </div>
  );
}
