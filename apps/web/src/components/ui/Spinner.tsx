import { LoaderCircle } from 'lucide-react';
import { cn } from './cn';

export function Spinner({ className, label = 'Carregando…' }: { className?: string; label?: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-muted">
      <LoaderCircle aria-hidden className={cn('size-5 animate-spin', className)} />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function PageLoading({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div className="grid min-h-[40vh] place-items-center">
      <Spinner className="size-8 text-secondary" label={label} />
    </div>
  );
}
