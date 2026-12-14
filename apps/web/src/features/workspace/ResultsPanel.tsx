import {
  formatPythonArgs,
  formatPythonValue,
  SUBMISSION_STATUS_LABELS,
  type ExecutionResultView,
  type SubmitResultView,
  type TestResultView,
} from '@bts/shared';
import { ArrowRight, CheckCircle2, CircleAlert, Clock, Cpu, EyeOff, Lock, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { REPEAT_MESSAGES } from '@/features/celebration/messages';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/components/ui/cn';
import { ApiError } from '@/services/api-client';

const formatMs = (ms: number) => (ms < 1 ? '< 1 ms' : `${Math.round(ms)} ms`);

const VERDICT_LABEL: Record<TestResultView['verdict'], string> = {
  passed: 'Passou',
  wrong_answer: 'Resposta incorreta',
  runtime_error: 'Erro de execução',
  time_limit_exceeded: 'Tempo excedido',
  internal_error: 'Erro interno',
  not_run: 'Não executado',
};

function Block({ label, children, tone }: { label: string; children: string; tone?: 'error' }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-muted">{label}</p>
      <pre
        className={cn(
          'max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-xl border px-3 py-2 font-mono text-[0.8rem]',
          tone === 'error' ? 'border-error/30 bg-error/10 text-error' : 'border-line-soft bg-bg/60 text-text',
        )}
      >
        {children}
      </pre>
    </div>
  );
}

function TestDetail({ test, paramOrder }: { test: TestResultView; paramOrder: string[] }) {
  if (test.hidden) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-line-soft bg-elevated/40 p-4 text-sm text-muted">
        <Lock aria-hidden className="mt-0.5 size-4 shrink-0 text-secondary" />
        <p>
          Este é um teste oculto: a entrada e a saída esperada não são mostradas, para você treinar o raciocínio sobre casos que
          não estão no enunciado.{test.message ? ` ${test.message}` : ''} Pense em casos de borda: listas vazias, valores repetidos, extremos.
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {test.args && <Block label="Entrada">{formatPythonArgs(test.args, paramOrder)}</Block>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Block label="Saída esperada">{formatPythonValue(test.expected)}</Block>
        {'actual' in test && <Block label="Sua saída">{formatPythonValue(test.actual)}</Block>}
      </div>
      {test.message && <Block label="Mensagem" tone="error">{test.message}</Block>}
      {test.stdout && <Block label="Saída padrão (print)">{test.stdout}</Block>}
      {test.stderr && <Block label="Saída de erro (stderr)">{test.stderr}</Block>}
    </div>
  );
}

function StatusHeader({ result }: { result: ExecutionResultView }) {
  const ok = result.status === 'accepted';
  const Icon = ok ? CheckCircle2 : result.status === 'internal_error' ? CircleAlert : XCircle;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <h3 className={cn('flex items-center gap-2 text-lg font-semibold', ok ? 'text-success' : 'text-error')}>
        <Icon aria-hidden className="size-5" />
        {SUBMISSION_STATUS_LABELS[result.status]}
      </h3>
      <span className="font-mono text-sm text-muted">
        {result.passed} / {result.total} {result.mode === 'run' ? 'exemplos' : 'testes'}
      </span>
      {result.timeMs !== null && (
        <span className="inline-flex items-center gap-1 text-xs text-faint"><Clock aria-hidden className="size-3.5" /> {formatMs(result.timeMs)}</span>
      )}
      {result.memoryKb !== null && (
        <span className="inline-flex items-center gap-1 text-xs text-faint"><Cpu aria-hidden className="size-3.5" /> {(result.memoryKb / 1024).toFixed(1)} MB</span>
      )}
    </div>
  );
}

function AcceptedCard({ result, onShowSolution }: { result: SubmitResultView; onShowSolution: () => void }) {
  const { submission } = result;
  return (
    <div className="rounded-2xl border border-success/30 bg-success/10 p-4">
      <p className="font-semibold text-success">
        {submission.firstCompletion
          ? 'Desafio concluído! Seu progresso foi salvo. 💜'
          : REPEAT_MESSAGES[submission.submissionId.charCodeAt(0) % REPEAT_MESSAGES.length]}
      </p>
      {submission.solution && (
        <p className="mt-1 text-sm text-text/90">
          Complexidade de referência: tempo <strong>{submission.solution.timeComplexity}</strong>, espaço{' '}
          <strong>{submission.solution.spaceComplexity}</strong>.
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={onShowSolution}>Ver explicação da solução</Button>
        {submission.nextChallenge && (
          <Link
            to={`/desafios/${submission.nextChallenge.slug}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3 text-sm font-semibold text-white hover:bg-primary-strong"
          >
            Próximo: #{submission.nextChallenge.number} {submission.nextChallenge.title} <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>
    </div>
  );
}

export interface ResultsPanelProps {
  result: ExecutionResultView | SubmitResultView | null;
  pending: 'run' | 'submit' | null;
  error: unknown;
  onRetry?: () => void;
  paramOrder: string[];
  onShowSolution: () => void;
}

export function ResultsPanel({ result, pending, error, onRetry, paramOrder, onShowSolution }: ResultsPanelProps) {
  const [selected, setSelected] = useState(0);
  useEffect(() => {
    // Ao chegar um resultado novo, abre o primeiro teste que falhou.
    if (!result) return;
    const firstFail = result.tests.findIndex((t) => t.verdict !== 'passed');
    setSelected(firstFail >= 0 ? firstFail : 0);
  }, [result]);

  if (pending) {
    return (
      <div className="flex items-center gap-3 p-4 text-sm text-muted" aria-live="polite">
        <Spinner label="Executando…" />
        {pending === 'run' ? 'Executando os exemplos no ambiente isolado…' : 'Avaliando com todos os testes, inclusive os ocultos…'}
      </div>
    );
  }

  if (error) {
    const unavailable = error instanceof ApiError && (error.status === 503 || error.isNetworkError);
    const busy = error instanceof ApiError && error.status === 429;
    return (
      <div role="alert" className="m-4 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm">
        <p className="font-semibold text-warning">{busy ? 'Aguarde um instante' : unavailable ? 'Execução indisponível no momento' : 'Não foi possível executar'}</p>
        <p className="mt-1 text-text/90">{error instanceof ApiError ? error.message : 'Ocorreu um erro inesperado.'}</p>
        <p className="mt-1 text-muted">Seu código está salvo. Isso não contou como tentativa.</p>
        {onRetry && (
          <Button size="sm" variant="secondary" className="mt-3" onClick={onRetry}>
            <RotateCcw aria-hidden className="size-4" /> Tentar de novo
          </Button>
        )}
      </div>
    );
  }

  if (!result) {
    return (
      <p className="p-4 text-sm text-muted">
        Use <strong className="text-text">Executar</strong> para testar com os exemplos e <strong className="text-text">Enviar</strong> para
        avaliar com todos os testes. <span className="hidden sm:inline">Atalhos: Ctrl+Enter e Ctrl+Shift+Enter.</span>
      </p>
    );
  }

  const test = result.tests[selected];
  const hiddenCount = result.tests.filter((t) => t.hidden).length;
  const hiddenPassed = result.tests.filter((t) => t.hidden && t.verdict === 'passed').length;

  return (
    <div className="space-y-4 p-4" aria-live="polite">
      <StatusHeader result={result} />
      <p className="text-sm text-text/90">{result.feedback}</p>
      {result.mode === 'submit' && 'submission' in result && result.status === 'accepted' && (
        <AcceptedCard result={result} onShowSolution={onShowSolution} />
      )}
      {result.setupError && (
        <Block label={result.setupError.line ? `Erro (linha ${result.setupError.line})` : 'Erro'} tone="error">
          {result.setupError.message}
        </Block>
      )}

      {!result.setupError && result.tests.length > 0 && (
        <>
          <div role="tablist" aria-label="Casos de teste" className="flex flex-wrap gap-1.5">
            {result.tests.map((t, i) =>
              t.hidden ? null : (
                <button
                  key={t.index}
                  role="tab"
                  type="button"
                  aria-selected={selected === i}
                  onClick={() => setSelected(i)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
                    selected === i ? 'border-secondary bg-elevated text-text' : 'border-line-soft text-muted hover:text-text',
                  )}
                >
                  {t.verdict === 'passed' ? <CheckCircle2 aria-hidden className="size-3.5 text-success" /> : <XCircle aria-hidden className="size-3.5 text-error" />}
                  Exemplo {i + 1}
                </button>
              ),
            )}
            {hiddenCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line-soft px-3 py-1 text-xs text-muted">
                <EyeOff aria-hidden className="size-3.5" /> Ocultos: {hiddenPassed}/{hiddenCount}
              </span>
            )}
          </div>
          {test && !test.hidden && (
            <div role="tabpanel">
              <p className={cn('mb-2 text-sm font-semibold', test.verdict === 'passed' ? 'text-success' : 'text-error')}>
                {VERDICT_LABEL[test.verdict]}
                {test.timeMs !== undefined && <span className="ml-2 font-normal text-faint">{formatMs(test.timeMs)}</span>}
              </p>
              <TestDetail test={test} paramOrder={paramOrder} />
            </div>
          )}
          {test?.hidden && <TestDetail test={test} paramOrder={paramOrder} />}
        </>
      )}
    </div>
  );
}
