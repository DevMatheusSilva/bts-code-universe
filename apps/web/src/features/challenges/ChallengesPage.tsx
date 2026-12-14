import { DIFFICULTIES, DIFFICULTY_LABELS, LEVELS, TOTAL_CHALLENGES, type Difficulty, type LevelSlug, type ProgressStatus } from '@bts/shared';
import { ListChecks, Search, X } from 'lucide-react';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { PROGRESS_STATUS_LABEL } from '@/components/ui/ProgressStatusIcon';
import { PageLoading } from '@/components/ui/Spinner';
import { useChallenges, type ChallengeFilters } from '@/services/challenges';
import { ChallengeRow } from './ChallengeRow';

const STATUSES: ProgressStatus[] = ['not_started', 'in_progress', 'completed'];

function Select({ label, value, onChange, options }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-xl border border-line bg-elevated px-3 text-sm font-normal text-text"
      >
        <option value="">Todos</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

export function ChallengesPage() {
  const [params, setParams] = useSearchParams();
  const filters: ChallengeFilters = {
    level: (params.get('nivel') as LevelSlug | null) ?? undefined,
    difficulty: (params.get('dificuldade') as Difficulty | null) ?? undefined,
    topic: params.get('topico') ?? undefined,
    status: (params.get('status') as ProgressStatus | null) ?? undefined,
    q: params.get('q') ?? undefined,
  };
  const { data, isPending, isError, error, refetch } = useChallenges(filters);
  // Tópicos disponíveis vêm do banco publicado, não de uma lista fixa.
  const all = useChallenges();
  const topics = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of all.data ?? []) for (const t of [c.primaryTopic, ...c.secondaryTopics]) map.set(t.id, t.label);
    return [...map].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
  }, [all.data]);
  const nextSlug = useMemo(() => all.data?.find((c) => c.progress.status !== 'completed')?.slug, [all.data]);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const hasFilters = [...params.keys()].length > 0;
  const published = all.data?.length;

  return (
    <>
      <PageHeader
        eyebrow="Desafios"
        title="Arena de desafios"
        description={
          published === undefined
            ? 'Navegue, filtre e escolha seu próximo problema.'
            : published >= TOTAL_CHALLENGES
              ? `Os ${TOTAL_CHALLENGES} desafios estão abertos: escolha por nível, dificuldade ou tópico.`
              : `${published} de ${TOTAL_CHALLENGES} desafios publicados até agora. Todos ficam abertos: escolha por nível, dificuldade ou tópico.`
        }
      />

      <div className="card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
          Buscar
          <span className="relative">
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <input
              type="search"
              value={filters.q ?? ''}
              onChange={(e) => set('q', e.target.value)}
              placeholder="Título ou número"
              maxLength={80}
              className="h-10 w-full rounded-xl border border-line bg-elevated pl-9 pr-3 text-sm font-normal text-text placeholder:text-faint"
            />
          </span>
        </label>
        <Select label="Nível" value={filters.level ?? ''} onChange={(v) => set('nivel', v)} options={LEVELS.map((l) => ({ value: l.slug, label: l.name }))} />
        <Select label="Dificuldade" value={filters.difficulty ?? ''} onChange={(v) => set('dificuldade', v)} options={DIFFICULTIES.map((d) => ({ value: d, label: DIFFICULTY_LABELS[d] }))} />
        <Select label="Tópico" value={filters.topic ?? ''} onChange={(v) => set('topico', v)} options={topics} />
        <Select label="Status" value={filters.status ?? ''} onChange={(v) => set('status', v)} options={STATUSES.map((s) => ({ value: s, label: PROGRESS_STATUS_LABEL[s] }))} />
      </div>

      {isPending ? (
        <PageLoading label="Carregando desafios…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyState icon={ListChecks} title={hasFilters ? 'Nenhum desafio com esses filtros' : 'Nenhum desafio publicado ainda'}>
          {hasFilters ? (
            <Button variant="secondary" className="mt-3" onClick={() => setParams({}, { replace: true })}>
              <X aria-hidden className="size-4" /> Limpar filtros
            </Button>
          ) : (
            'Rode o seed do banco (pnpm db:seed) para carregar os desafios.'
          )}
        </EmptyState>
      ) : (
        <ul className="space-y-2" aria-label="Desafios">
          {data.map((c) => (
            <ChallengeRow key={c.id} challenge={c} highlighted={c.slug === nextSlug} />
          ))}
        </ul>
      )}
    </>
  );
}
