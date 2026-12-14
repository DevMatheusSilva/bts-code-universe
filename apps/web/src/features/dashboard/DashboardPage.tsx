import type { ProgressSummary } from '@bts/shared';
import { ArrowRight, CheckCircle2, Flame, Layers, Sparkles, Target, Trophy, type LucideIcon } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DifficultyBadge } from '@/components/ui/DifficultyBadge';
import { ErrorState } from '@/components/ui/ErrorState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { PageLoading } from '@/components/ui/Spinner';
import { AchievementIcon } from '@/components/ui/AchievementIcon';
import { useUnlockedAchievements } from '@/services/achievements';
import { useProgress } from '@/services/challenges';
import { encouragementFor } from './encouragements';

function Stat({ icon: Icon, label, value, hint }: { icon: LucideIcon; label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-line-soft bg-elevated/50 p-4">
      <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
        <Icon aria-hidden className="size-4 text-secondary" /> {label}
      </dt>
      <dd className="mt-2 font-display text-2xl font-semibold">{value}</dd>
      {hint && <dd className="mt-1 text-xs text-faint">{hint}</dd>}
    </div>
  );
}

function RecentAchievements() {
  const query = useUnlockedAchievements();
  if (query.isPending) return <p className="mt-2 text-sm text-faint">Carregando…</p>;
  if (query.isError) return <p className="mt-2 text-sm text-faint">Não foi possível carregar as conquistas.</p>;
  if (query.data.length === 0) return <p className="mt-2 text-sm text-muted">Conclua seu primeiro desafio para ganhar a Primeira Nota Roxa. 💜</p>;
  return (
    <>
      <ul className="mt-3 space-y-2" aria-label="Conquistas recentes">
        {query.data.slice(0, 3).map((a) => (
          <li key={a.slug} className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-warning/15 text-warning">
              <AchievementIcon name={a.icon} className="size-4" />
            </span>
            <span className="text-sm font-semibold">{a.name}</span>
          </li>
        ))}
      </ul>
      <Link to="/conquistas" className="mt-3 inline-block text-sm text-accent hover:underline">Ver todas as conquistas</Link>
    </>
  );
}

function ContinueCard({ summary }: { summary: ProgressSummary }) {
  const next = summary.nextChallenge;
  if (!next) {
    return (
      <Card aria-labelledby="continuar">
        <h2 id="continuar" className="text-lg font-semibold">Continue aprendendo</h2>
        <p className="mt-2 text-sm text-muted">
          {summary.publishedChallenges === 0
            ? 'Nenhum desafio publicado ainda.'
            : summary.publishedChallenges >= summary.totalChallenges
              ? 'Você concluiu os 100 desafios. Do Debut à Lenda — que jornada! 💜'
              : 'Você concluiu todos os desafios publicados até agora! Novos desafios estão a caminho. 💜'}
        </p>
      </Card>
    );
  }
  const started = next.progress.status === 'in_progress';
  return (
    <Card aria-labelledby="continuar" className="relative overflow-hidden border-primary/40">
      <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-10 size-64 rounded-full bg-secondary/15 blur-3xl" />
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
        {started ? 'Continue de onde parou' : 'Próximo desafio recomendado'}
      </p>
      <h2 id="continuar" className="mt-2 text-xl font-semibold sm:text-2xl">
        <span className="font-mono text-base text-faint">#{next.number}</span> {next.title}
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <DifficultyBadge difficulty={next.difficulty} />
        <Badge tone="primary">{next.primaryTopic.label}</Badge>
        <Badge>{next.level.name}</Badge>
      </div>
      <p className="mt-3 max-w-2xl text-sm text-muted">{next.summary}</p>
      <Link
        to={`/desafios/${next.slug}`}
        className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-strong"
      >
        {started ? 'Continuar' : 'Começar'} <ArrowRight aria-hidden className="size-4" />
      </Link>
    </Card>
  );
}

export function DashboardPage() {
  const encouragement = useMemo(() => encouragementFor(new Date()), []);
  const { data: summary, isPending, isError, error, refetch } = useProgress();

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/25 blur-3xl" />
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Início</p>
        <h1 className="text-2xl font-semibold sm:text-4xl">
          Bem-vinda de volta, <span className="text-gradient">ARMY</span>!
        </h1>
        <p className="mt-3 max-w-xl text-muted">Pronta para mais um desafio?</p>
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-elevated px-4 py-2 text-sm text-accent">
          <Sparkles aria-hidden className="size-4" />
          {encouragement}
        </p>
      </Card>

      {isPending ? (
        <PageLoading label="Carregando seu progresso…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} title="Não foi possível carregar seu progresso" />
      ) : (
        <>
          <ContinueCard summary={summary} />

          <section aria-labelledby="progresso" className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 id="progresso" className="text-lg font-semibold">Seu progresso</h2>
              <p className="font-mono text-sm text-muted">{summary.completionPercentage}% do universo</p>
            </div>
            <ProgressBar className="mt-3" value={summary.completedChallenges} max={summary.totalChallenges} label="Progresso geral" />
            <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat icon={CheckCircle2} label="Concluídos" value={`${summary.completedChallenges}/${summary.totalChallenges}`} hint={summary.publishedChallenges >= summary.totalChallenges ? 'todos publicados' : `${summary.publishedChallenges} publicados até agora`} />
              <Stat icon={Target} label="Em andamento" value={String(summary.inProgressChallenges)} />
              <Stat icon={Layers} label="Nível atual" value={summary.currentLevel.name} />
              <Stat
                icon={Flame}
                label="Sequência"
                value={`${summary.streakDays} dia${summary.streakDays === 1 ? '' : 's'}`}
                hint={`${summary.successfulSubmissions} submissão(ões) aceita(s)`}
              />
            </dl>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section aria-labelledby="niveis" className="card p-5 sm:p-6">
              <h2 id="niveis" className="text-lg font-semibold">Progresso por nível</h2>
              <ul className="mt-4 space-y-4">
                {summary.levels.map((level) => (
                  <li key={level.slug}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="font-semibold">{level.name}</span>
                      <span className="font-mono text-xs text-muted">{level.completedChallenges}/{level.totalChallenges}</span>
                    </div>
                    <ProgressBar value={level.completedChallenges} max={level.totalChallenges} label={`Progresso em ${level.name}`} />
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="recentes" className="card p-5 sm:p-6">
              <h2 id="recentes" className="text-lg font-semibold">Concluídos recentemente</h2>
              {summary.recentCompletions.length === 0 ? (
                <p className="mt-3 text-sm text-muted">Seu primeiro desafio concluído aparece aqui. Bora? 💜</p>
              ) : (
                <ul className="mt-3 divide-y divide-line-soft">
                  {summary.recentCompletions.map((r) => (
                    <li key={r.challenge.slug} className="flex items-center justify-between gap-3 py-2.5">
                      <Link to={`/desafios/${r.challenge.slug}`} className="min-w-0 truncate text-sm font-semibold hover:text-accent">
                        #{r.challenge.number} {r.challenge.title}
                      </Link>
                      <time dateTime={r.completedAt} className="shrink-0 text-xs text-faint">
                        {new Date(r.completedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                      </time>
                    </li>
                  ))}
                </ul>
              )}
              <h3 className="mt-6 flex items-center gap-2 text-sm font-semibold text-muted">
                <Trophy aria-hidden className="size-4 text-secondary" /> Conquistas recentes
              </h3>
              <RecentAchievements />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
