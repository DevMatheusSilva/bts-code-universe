import type { ChallengeDetail, ExecutionResultView, Language, SubmitResultView } from '@bts/shared';
import { Play, RotateCcw, Send, TriangleAlert } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { CelebrationModal } from '@/features/celebration/CelebrationModal';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageLoading, Spinner } from '@/components/ui/Spinner';
import { ApiError } from '@/services/api-client';
import { useChallenge } from '@/services/challenges';
import { useExecutionAvailability } from '@/services/execution-availability';
import { useRunCode, useSubmitCode } from '@/services/submissions';
import { ProblemPanel, type ProblemTab } from './ProblemPanel';
import { ResultsPanel } from './ResultsPanel';
import { SplitPane } from './SplitPane';
import { useDraft, type DraftSaveState } from './useDraft';

const CodeEditor = lazy(() => import('./editor/CodeEditor'));

const LANGUAGE_LABEL: Record<Language, string> = { python: 'Python 3' };

const SAVE_LABEL: Record<DraftSaveState, string> = {
  loading: 'Carregando rascunho…',
  idle: '',
  pending: 'Alterações não salvas',
  saving: 'Salvando…',
  saved: 'Rascunho salvo',
  'local-only': 'Salvo só neste navegador (sem conexão com a API)',
};

type Outcome =
  | { kind: 'result'; result: ExecutionResultView | SubmitResultView }
  | { kind: 'error'; error: unknown; action: 'run' | 'submit' }
  | null;

function Workspace({ challenge }: { challenge: ChallengeDetail }) {
  const [language, setLanguage] = useState<Language>(challenge.languages[0] ?? 'python');
  const starter = challenge.starterCode[language] ?? '';
  const draft = useDraft(challenge.id, language, starter);
  const execution = useExecutionAvailability();
  const run = useRunCode();
  const submit = useSubmitCode(challenge.slug);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [tab, setTab] = useState<ProblemTab>('description');
  const [confirmReset, setConfirmReset] = useState(false);
  const [celebrating, setCelebrating] = useState<SubmitResultView['submission'] | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const pending = run.isPending ? 'run' : submit.isPending ? 'submit' : null;
  const canExecute = execution.available && draft.code !== null && draft.code.trim() !== '' && !pending;

  const execute = (action: 'run' | 'submit') => {
    if (!canExecute || draft.code === null) return;
    draft.saveNow();
    setOutcome(null);
    const req = { challengeId: challenge.id, language, sourceCode: draft.code };
    const callbacks = {
      onSuccess: (result: ExecutionResultView | SubmitResultView) => {
        setOutcome({ kind: 'result', result });
        // Comemoração completa só na primeira conclusão (o backend decide e manda os dados).
        if ('submission' in result && result.submission.celebration) setCelebrating(result.submission);
      },
      onError: (error: unknown) => setOutcome({ kind: 'error', error, action }),
    };
    if (action === 'run') run.mutate(req, callbacks);
    else submit.mutate(req, callbacks);
  };

  const onReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      resetTimer.current = setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    clearTimeout(resetTimer.current);
    setConfirmReset(false);
    draft.reset();
    setOutcome(null);
  };

  const result = outcome?.kind === 'result' ? outcome.result : null;
  const errorLine = result?.status === 'compilation_error' ? (result.setupError?.line ?? null) : null;

  return (
    <>
    {celebrating?.celebration && (
      <CelebrationModal
        celebration={celebrating.celebration}
        nextChallenge={celebrating.nextChallenge}
        onClose={() => setCelebrating(null)}
      />
    )}
    <SplitPane
      left={<ProblemPanel challenge={challenge} tab={tab} onTabChange={setTab} onLoadCode={draft.update} />}
      right={
        <div className="card flex h-full min-h-0 flex-col overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-line-soft px-3 py-2">
            <label className="sr-only" htmlFor="linguagem">Linguagem</label>
            <select
              id="linguagem"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="h-8 rounded-lg border border-line bg-elevated px-2 text-sm"
            >
              {challenge.languages.map((l) => <option key={l} value={l}>{LANGUAGE_LABEL[l]}</option>)}
            </select>
            <span className="text-xs text-faint" aria-live="polite">{SAVE_LABEL[draft.state]}</span>
            <Button size="sm" variant="ghost" className="ml-auto" onClick={onReset} disabled={draft.code === null}>
              <RotateCcw aria-hidden className="size-4" />
              {confirmReset ? 'Confirmar: voltar ao código inicial?' : 'Resetar código'}
            </Button>
          </div>

          <div className="h-[55vh] min-h-[280px] lg:h-auto lg:min-h-0 lg:flex-1">
            {draft.code === null ? (
              <div className="grid h-full place-items-center"><Spinner label="Carregando rascunho…" /></div>
            ) : (
              <Suspense fallback={<div className="grid h-full place-items-center"><Spinner label="Carregando editor…" /></div>}>
                <CodeEditor
                  value={draft.code}
                  onChange={draft.update}
                  language={language}
                  onRun={() => execute('run')}
                  onSubmit={() => execute('submit')}
                  onSave={draft.saveNow}
                  errorLine={errorLine}
                  errorMessage={result?.setupError?.message}
                />
              </Suspense>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-line-soft px-3 py-2">
            {!execution.available && !execution.checking && (
              <p className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-warning" role="status">
                <TriangleAlert aria-hidden className="size-4 shrink-0" />
                <span>Execução indisponível: {execution.reason} Seu código continua sendo salvo.</span>
              </p>
            )}
            <div className="ml-auto flex gap-2">
              <Button variant="secondary" onClick={() => execute('run')} disabled={!canExecute} title="Ctrl+Enter">
                <Play aria-hidden className="size-4" /> Executar
              </Button>
              <Button onClick={() => execute('submit')} disabled={!canExecute} title="Ctrl+Shift+Enter">
                <Send aria-hidden className="size-4" /> Enviar
              </Button>
            </div>
          </div>

          <section aria-label="Resultados" className="max-h-[45vh] min-h-[120px] overflow-y-auto border-t border-line-soft lg:h-[38%] lg:max-h-none lg:shrink-0">
            <ResultsPanel
              result={result}
              pending={pending}
              error={outcome?.kind === 'error' ? outcome.error : null}
              onRetry={outcome?.kind === 'error' ? () => execute(outcome.action) : undefined}
              paramOrder={challenge.signature.params.map((p) => p.name)}
              onShowSolution={() => setTab('solution')}
            />
          </section>
        </div>
      }
    />
    </>
  );
}

export function ChallengeWorkspacePage() {
  const { slug = '' } = useParams();
  const { data: challenge, isPending, isError, error, refetch } = useChallenge(slug);

  useEffect(() => {
    if (challenge) document.title = `${challenge.title} · BTS Code Universe`;
    return () => {
      document.title = 'BTS Code Universe';
    };
  }, [challenge]);

  if (isPending) return <PageLoading label="Carregando desafio…" />;
  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="p-4 lg:p-10">
        <ErrorState error={error} title={notFound ? 'Desafio não encontrado' : 'Não foi possível carregar o desafio'} onRetry={notFound ? undefined : () => void refetch()} />
      </div>
    );
  }
  // `key`: trocar de desafio recria o workspace (rascunho, resultados e abas do desafio certo).
  return <Workspace key={challenge.id} challenge={challenge} />;
}
