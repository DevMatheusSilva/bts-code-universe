import { useId } from 'react';

export function Logo({ compact = false }: { compact?: boolean }) {
  // id único: há dois logos na página (sidebar e cabeçalho mobile) e um deles fica oculto.
  const gradientId = useId();
  return (
    <span className="flex items-center gap-2.5">
      <svg aria-hidden viewBox="0 0 64 64" className="size-9 shrink-0">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d8b4fe" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="#261e3d" />
        <path d="M32 50s-15-8.6-15-20.2C17 23.6 21.4 19 26.6 19c2.4 0 4.3 1.1 5.4 2.9 1.1-1.8 3-2.9 5.4-2.9C42.6 19 47 23.6 47 29.8 47 41.4 32 50 32 50z" fill={`url(#${gradientId})`} />
        <path d="M27 31l-3 3 3 3M37 31l3 3-3 3" stroke="#100d1c" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {!compact && (
        <span className="leading-tight">
          <span className="block font-display text-sm font-semibold tracking-tight">BTS Code</span>
          <span className="block font-display text-sm font-semibold tracking-tight text-gradient">Universe</span>
        </span>
      )}
    </span>
  );
}
