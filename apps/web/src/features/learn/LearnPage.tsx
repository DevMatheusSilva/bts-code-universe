import type { LevelProgress } from '@bts/shared';
import { CircleCheck, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { PageLoading } from '@/components/ui/Spinner';
import { ChallengeRow } from '@/features/challenges/ChallengeRow';
import { useChallenges, useLevels } from '@/services/challenges';

function LevelStatus({ level }: { level: LevelProgress }) {
  if (level.status === 'completed') return <Badge tone="success"><CircleCheck aria-hidden className="size-3.5" /> Concluído</Badge>;
  if (level.status === 'in_progress') return <Badge tone="primary">Em andamento</Badge>;
  return <Badge>Não iniciado</Badge>;
}

export function LearnPage() {
  const levels = useLevels();
  const challenges = useChallenges();
  const nextSlug = useMemo(() => challenges.data?.find((c) => c.progress.status !== 'completed')?.slug, [challenges.data]);

  if (levels.isPending || challenges.isPending) return <PageLoading label="Carregando a trilha…" />;
  if (levels.isError) return <ErrorState error={levels.error} onRetry={() => void levels.refetch()} />;
  if (challenges.isError) return <ErrorState error={challenges.error} onRetry={() => void challenges.refetch()} />;

  return (
    <>
      <PageHeader
        eyebrow="Trilha de aprendizado"
        title="Cinco eras, cem desafios"
        description="Uma progressão do básico ao lendário. Todos os níveis ficam abertos: a trilha só recomenda a ordem — e o próximo passo fica destacado."
      />
      <ol className="space-y-6">
        {levels.data.map((level) => {
          const own = challenges.data.filter((c) => c.level.slug === level.slug);
          const upcoming = level.totalChallenges - level.publishedChallenges;
          return (
            <li key={level.slug} className="card p-5 sm:p-6" aria-labelledby={`nivel-${level.slug}`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Nível {level.order}</p>
                  <h2 id={`nivel-${level.slug}`} className="mt-1 text-xl font-semibold">{level.name}</h2>
                  <p className="mt-2 text-sm text-muted">{level.description}</p>
                </div>
                <LevelStatus level={level} />
              </div>
              <div className="mt-4 flex items-center gap-3">
                <ProgressBar value={level.completedChallenges} max={level.totalChallenges} label={`Progresso em ${level.name}`} />
                <span className="shrink-0 font-mono text-xs text-muted">
                  {level.completedChallenges}/{level.totalChallenges}
                </span>
              </div>
              {own.length > 0 && (
                <ul className="mt-5 space-y-2" aria-label={`Desafios de ${level.name}`}>
                  {own.map((c) => (
                    <ChallengeRow key={c.id} challenge={c} highlighted={c.slug === nextSlug} />
                  ))}
                </ul>
              )}
              {upcoming > 0 && (
                <p className="mt-4 flex items-center gap-2 text-sm text-faint">
                  <Sparkles aria-hidden className="size-4" />
                  {upcoming === level.totalChallenges
                    ? `Os ${upcoming} desafios deste nível ainda estão sendo escritos.`
                    : `Mais ${upcoming} desafio${upcoming > 1 ? 's' : ''} chegando neste nível.`}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
