import { cn } from './cn';

export function ProgressBar({ value, max, label, className }: { value: number; max: number; label: string; className?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-elevated', className)}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-accent transition-[width] duration-700"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
