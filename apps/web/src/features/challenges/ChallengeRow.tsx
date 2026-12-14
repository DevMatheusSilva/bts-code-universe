import type { ChallengeSummary } from '@bts/shared';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { DifficultyBadge } from '@/components/ui/DifficultyBadge';
import { ProgressStatusIcon } from '@/components/ui/ProgressStatusIcon';
import { cn } from '@/components/ui/cn';

export function ChallengeRow({ challenge, highlighted = false }: { challenge: ChallengeSummary; highlighted?: boolean }) {
  return (
    <li>
      <Link
        to={`/desafios/${challenge.slug}`}
        className={cn(
          'group flex items-center gap-4 rounded-2xl border px-4 py-3 transition-colors',
          highlighted ? 'border-primary/50 bg-primary/10' : 'border-line-soft bg-surface/60 hover:border-secondary/50 hover:bg-elevated/60',
        )}
      >
        <ProgressStatusIcon status={challenge.progress.status} />
        <span className="w-8 shrink-0 font-mono text-sm text-faint">#{challenge.number}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold group-hover:text-accent">{challenge.title}</span>
          <span className="mt-0.5 block truncate text-xs text-muted">
            {challenge.level.name} · {challenge.primaryTopic.label}
          </span>
        </span>
        {highlighted && <span className="hidden rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white sm:inline">Próximo</span>}
        <DifficultyBadge difficulty={challenge.difficulty} />
        <ChevronRight aria-hidden className="size-4 shrink-0 text-faint group-hover:text-accent" />
      </Link>
    </li>
  );
}
