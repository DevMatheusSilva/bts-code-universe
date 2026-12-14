import type { AchievementView } from '@bts/shared';
import { Lock } from 'lucide-react';
import { AchievementIcon } from '@/components/ui/AchievementIcon';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { PageLoading } from '@/components/ui/Spinner';
import { cn } from '@/components/ui/cn';
import { useAchievements } from '@/services/achievements';

function AchievementCard({ a }: { a: AchievementView }) {
  return (
    <li
      className={cn(
        'flex gap-4 rounded-2xl border p-4',
        a.unlocked ? 'border-warning/30 bg-warning/5' : 'border-line-soft bg-elevated/30',
      )}
    >
      <span
        className={cn(
          'relative grid size-12 shrink-0 place-items-center rounded-full',
          a.unlocked ? 'bg-warning/20 text-warning' : 'bg-elevated text-faint',
        )}
      >
        <AchievementIcon name={a.icon} className="size-6" />
        {!a.unlocked && <Lock aria-hidden className="absolute -bottom-0.5 -right-0.5 size-4 rounded-full bg-surface p-0.5 text-muted" />}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className={cn('font-semibold', !a.unlocked && 'text-muted')}>{a.name}</h3>
        <p className="text-sm text-muted">{a.description}</p>
        {a.unlocked && a.unlockedAt ? (
          <p className="mt-2 text-xs text-warning">
            Desbloqueada em{' '}
            <time dateTime={a.unlockedAt}>{new Date(a.unlockedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</time>
          </p>
        ) : (
          <div className="mt-2 flex items-center gap-3">
            <ProgressBar className="flex-1" value={a.progress.current} max={a.progress.target} label={`Progresso em ${a.name}`} />
            <span className="font-mono text-xs text-faint">
              {a.progress.current}/{a.progress.target}
            </span>
          </div>
        )}
      </div>
    </li>
  );
}

export function AchievementsPage() {
  const query = useAchievements();
  const list = query.data ?? [];
  const unlocked = list.filter((a) => a.unlocked);
  const locked = list.filter((a) => !a.unlocked);

  return (
    <>
      <PageHeader
        eyebrow="Hall da Fama"
        title="Conquistas"
        description={query.data ? `${unlocked.length} de ${list.length} desbloqueadas. Cada uma celebra um passo real na sua jornada.` : 'Cada conquista celebra um passo real na sua jornada.'}
      />
      {query.isPending ? (
        <PageLoading label="Carregando conquistas" />
      ) : query.isError ? (
        <ErrorState error={query.error} title="Não foi possível carregar as conquistas" onRetry={() => void query.refetch()} />
      ) : (
        <div className="space-y-8">
          {unlocked.length > 0 && (
            <section aria-labelledby="desbloqueadas">
              <h2 id="desbloqueadas" className="mb-3 text-lg font-semibold">Desbloqueadas</h2>
              <ul className="grid gap-3 md:grid-cols-2">{unlocked.map((a) => <AchievementCard key={a.slug} a={a} />)}</ul>
            </section>
          )}
          {locked.length > 0 && (
            <section aria-labelledby="a-conquistar">
              <h2 id="a-conquistar" className="mb-3 text-lg font-semibold">A conquistar</h2>
              <ul className="grid gap-3 md:grid-cols-2">{locked.map((a) => <AchievementCard key={a.slug} a={a} />)}</ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
