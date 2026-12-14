import { formatPythonArgs, formatPythonValue, SUBMISSION_STATUS_LABELS, type ChallengeDetail } from '@bts/shared';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight, History, Lightbulb, Lock, Sparkles, TriangleAlert, Upload } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DifficultyBadge } from '@/components/ui/DifficultyBadge';
import { Markdown } from '@/components/ui/Markdown';
import { ProgressStatusIcon } from '@/components/ui/ProgressStatusIcon';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/components/ui/cn';
import { ApiError } from '@/services/api-client';
import { useRevealHint } from '@/services/challenges';
import { fetchSubmission, useSubmissionHistory } from '@/services/submissions';

export type ProblemTab = 'description' | 'hints' | 'solution' | 'submissions';

const TABS: { id: ProblemTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'description', label: 'Descrição', icon: BookOpen },
  { id: 'hints', label: 'Dicas', icon: Lightbulb },
  { id: 'solution', label: 'Solução', icon: Sparkles },
  { id: 'submissions', label: 'Submissões', icon: History },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-secondary">{title}</h3>
      {children}
    </section>
  );
}

function Description({ challenge }: { challenge: ChallengeDetail }) {
  const paramOrder = challenge.signature.params.map((p) => p.name);
  return (
    <>
      {challenge.prerequisiteWarning && (
        <p className="mb-4 flex gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" /> {challenge.prerequisiteWarning}
        </p>
      )}
      <aside aria-label="História" className="rounded-2xl border border-primary/25 bg-primary/8 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">A história</p>
        <Markdown className="text-sm">{challenge.story}</Markdown>
      </aside>
      <Section title="O problema">
        <Markdown>{challenge.statement}</Markdown>
      </Section>
      <Section title="Entrada">
        <Markdown>{challenge.inputDescription}</Markdown>
      </Section>
      <Section title="Saída">
        <Markdown>{challenge.outputDescription}</Markdown>
      </Section>
      <Section title="Exemplos">
        <ol className="space-y-3">
          {challenge.examples.map((ex, i) => (
            <li key={i} className="rounded-2xl border border-line-soft bg-elevated/40 p-4">
              <p className="mb-2 text-sm font-semibold">Exemplo {i + 1}</p>
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-bg/60 px-3 py-2 font-mono text-[0.8rem]">
                <span className="text-muted">Entrada: </span>{formatPythonArgs(ex.args, paramOrder)}
                {'\n'}
                <span className="text-muted">Saída:   </span>{formatPythonValue(ex.output)}
              </pre>
              <Markdown className="mt-1 text-sm text-muted">{ex.explanation}</Markdown>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="Restrições">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {challenge.constraints.map((c) => (
            <li key={c}><Markdown className="[&_p]:my-0">{c}</Markdown></li>
          ))}
        </ul>
      </Section>
      <Section title="Objetivos de aprendizagem">
        <ul className="list-disc space-y-1 pl-5 text-sm text-text/90">
          {challenge.learningObjectives.map((o) => <li key={o}>{o}</li>)}
        </ul>
      </Section>
      <Section title="Conceitos">
        <div className="flex flex-wrap gap-2">
          {[challenge.primaryTopic, ...challenge.secondaryTopics].map((t) => <Badge key={t.id} tone="primary">{t.label}</Badge>)}
        </div>
      </Section>
    </>
  );
}

function Hints({ challenge }: { challenge: ChallengeDetail }) {
  const reveal = useRevealHint(challenge.slug);
  const nextIndex = challenge.revealedHints.length;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        As dicas são progressivas: comece pela primeira e só abra a próxima se precisar. Elas apontam o caminho sem entregar a implementação.
      </p>
      <ol className="space-y-3">
        {challenge.revealedHints.map((h) => (
          <li key={h.index} className="rounded-2xl border border-line-soft bg-elevated/40 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Dica {h.index + 1}</p>
            <Markdown className="text-sm">{h.text}</Markdown>
          </li>
        ))}
      </ol>
      {nextIndex < challenge.hintCount ? (
        <Button variant="secondary" onClick={() => reveal.mutate(nextIndex)} disabled={reveal.isPending}>
          <Lightbulb aria-hidden className="size-4" />
          {reveal.isPending ? 'Abrindo…' : `Mostrar dica ${nextIndex + 1} de ${challenge.hintCount}`}
        </Button>
      ) : (
        <p className="text-sm text-muted">Você já viu todas as dicas. A explicação completa fica disponível depois que o desafio for aceito.</p>
      )}
      {reveal.isError && (
        <p role="alert" className="text-sm text-error">{reveal.error instanceof ApiError ? reveal.error.message : 'Não foi possível abrir a dica.'}</p>
      )}
    </div>
  );
}

function Solution({ challenge }: { challenge: ChallengeDetail }) {
  if (!challenge.solution) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-line-soft bg-elevated/40 px-6 py-10 text-center">
        <Lock aria-hidden className="mb-3 size-7 text-secondary" />
        <p className="font-semibold">A explicação abre quando o desafio for aceito</p>
        <p className="mt-2 max-w-sm text-sm text-muted">Tente as dicas primeiro — descobrir o caminho é a parte que mais ensina.</p>
      </div>
    );
  }
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge tone="primary">Tempo: {challenge.solution.timeComplexity}</Badge>
        <Badge tone="primary">Espaço: {challenge.solution.spaceComplexity}</Badge>
      </div>
      <Markdown>{challenge.solution.explanation}</Markdown>
    </>
  );
}

function SubmissionCode({ id, onLoadCode }: { id: string; onLoadCode: (code: string) => void }) {
  const { data, isPending, isError } = useQuery({ queryKey: ['submission', id], queryFn: () => fetchSubmission(id), staleTime: Infinity });
  if (isPending) return <Spinner label="Carregando código…" />;
  if (isError) return <p className="text-sm text-error">Não foi possível carregar o código desta submissão.</p>;
  return (
    <div className="mt-2 space-y-2">
      <pre className="max-h-64 overflow-auto rounded-xl border border-line-soft bg-bg/60 p-3 font-mono text-[0.8rem]">{data.sourceCode}</pre>
      <Button size="sm" variant="secondary" onClick={() => onLoadCode(data.sourceCode)}>
        <Upload aria-hidden className="size-4" /> Carregar no editor
      </Button>
    </div>
  );
}

function Submissions({ challengeId, onLoadCode }: { challengeId: string; onLoadCode: (code: string) => void }) {
  const { data, isPending, isError } = useSubmissionHistory(challengeId);
  const [open, setOpen] = useState<string | null>(null);
  if (isPending) return <Spinner label="Carregando submissões…" />;
  if (isError) return <p className="text-sm text-error">Não foi possível carregar o histórico.</p>;
  if (data.length === 0) return <p className="text-sm text-muted">Nenhuma submissão ainda. Use “Enviar” quando estiver pronta.</p>;
  return (
    <ul className="divide-y divide-line-soft">
      {data.map((s) => (
        <li key={s.id} className="py-2">
          <button
            type="button"
            aria-expanded={open === s.id}
            onClick={() => setOpen(open === s.id ? null : s.id)}
            className="flex w-full items-center justify-between gap-3 rounded-lg px-1 py-1 text-left text-sm hover:bg-elevated/50"
          >
            <span className={cn('font-semibold', s.status === 'accepted' ? 'text-success' : 'text-error')}>
              {SUBMISSION_STATUS_LABELS[s.status]}
            </span>
            <span className="font-mono text-xs text-muted">{s.passedTests}/{s.totalTests}</span>
            <time dateTime={s.createdAt} className="text-xs text-faint">
              {new Date(s.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
            </time>
            <ChevronDown aria-hidden className={cn('size-4 text-faint transition-transform', open === s.id && 'rotate-180')} />
          </button>
          {open === s.id && <SubmissionCode id={s.id} onLoadCode={onLoadCode} />}
        </li>
      ))}
    </ul>
  );
}

export function ProblemPanel({ challenge, tab, onTabChange, onLoadCode }: {
  challenge: ChallengeDetail;
  tab: ProblemTab;
  onTabChange: (t: ProblemTab) => void;
  onLoadCode: (code: string) => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="border-b border-line-soft px-5 pb-3 pt-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <Link to="/desafios" className="hover:text-accent">Desafios</Link>
          <nav aria-label="Desafios vizinhos" className="flex gap-1">
            {challenge.previous && (
              <Link to={`/desafios/${challenge.previous.slug}`} title={challenge.previous.title} className="rounded-full p-1 hover:bg-elevated hover:text-text">
                <ChevronLeft aria-hidden className="size-4" /><span className="sr-only">Desafio anterior</span>
              </Link>
            )}
            {challenge.next && (
              <Link to={`/desafios/${challenge.next.slug}`} title={challenge.next.title} className="rounded-full p-1 hover:bg-elevated hover:text-text">
                <ChevronRight aria-hidden className="size-4" /><span className="sr-only">Próximo desafio</span>
              </Link>
            )}
          </nav>
        </div>
        <h1 className="mt-1 flex items-start gap-2 text-xl font-semibold">
          <ProgressStatusIcon status={challenge.progress.status} className="mt-1 size-5" />
          <span><span className="font-mono text-base text-faint">#{challenge.number}</span> {challenge.title}</span>
        </h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <DifficultyBadge difficulty={challenge.difficulty} />
          <Badge tone="primary">{challenge.primaryTopic.label}</Badge>
          <Badge>{challenge.level.name}</Badge>
        </div>
        <div role="tablist" aria-label="Seções do desafio" className="-mb-3 mt-3 flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`painel-${t.id}`}
              onClick={() => onTabChange(t.id)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold',
                tab === t.id ? 'border-secondary text-text' : 'border-transparent text-muted hover:text-text',
              )}
            >
              <t.icon aria-hidden className="size-4" />
              {t.label}
              {t.id === 'solution' && !challenge.solution && <Lock aria-hidden className="size-3 text-faint" />}
            </button>
          ))}
        </div>
      </header>
      <div role="tabpanel" id={`painel-${tab}`} aria-labelledby={`tab-${tab}`} className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        {tab === 'description' && <Description challenge={challenge} />}
        {tab === 'hints' && <Hints challenge={challenge} />}
        {tab === 'solution' && <Solution challenge={challenge} />}
        {tab === 'submissions' && <Submissions challengeId={challenge.id} onLoadCode={onLoadCode} />}
      </div>
    </div>
  );
}
