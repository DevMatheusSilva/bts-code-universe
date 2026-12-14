import type { SubmissionStatus } from '@bts/shared';
import { compareOutputs } from './compare.js';
import { parseHarnessOutput } from './harness.js';
import type { Comparator } from './schema.js';

/**
 * Resultado bruto de uma execução, independente do provedor (Judge0, runner local).
 * O adaptador do provedor é responsável por traduzir seus status para estes casos.
 */
export type ExecutionOutcome =
  | { kind: 'finished'; stdout: string; stderr: string; timeMs?: number; memoryKb?: number }
  | { kind: 'time_limit'; stdout: string; stderr: string; timeMs?: number; memoryKb?: number }
  | { kind: 'memory_limit'; stdout: string; stderr: string; timeMs?: number; memoryKb?: number }
  | { kind: 'crashed'; stdout: string; stderr: string; message: string; timeMs?: number; memoryKb?: number }
  /** Falha de infraestrutura: não é culpa do código do aluno e não conta como tentativa. */
  | { kind: 'provider_error'; message: string };

export type TestVerdict =
  | 'passed'
  | 'wrong_answer'
  | 'runtime_error'
  | 'time_limit_exceeded'
  | 'internal_error'
  | 'not_run';

export interface TestEvaluation {
  index: number;
  verdict: TestVerdict;
  actual?: unknown;
  expected: unknown;
  message?: string;
  stdout?: string;
  stderr?: string;
  timeMs?: number;
}

export interface EvaluationResult {
  status: SubmissionStatus;
  passed: number;
  total: number;
  tests: TestEvaluation[];
  /** Erro antes dos testes: sintaxe, erro no nível do módulo, função ausente. */
  setupError?: { message: string; line?: number };
  timeMs?: number;
  memoryKb?: number;
  /** true quando o problema foi de infraestrutura (não registrar como tentativa reprovada). */
  providerFailure: boolean;
}

const VERDICT_TO_STATUS: Record<Exclude<TestVerdict, 'passed' | 'not_run'>, SubmissionStatus> = {
  wrong_answer: 'wrong_answer',
  runtime_error: 'runtime_error',
  time_limit_exceeded: 'time_limit_exceeded',
  internal_error: 'internal_error',
};

export function evaluate(
  outcome: ExecutionOutcome,
  marker: string,
  expected: unknown[],
  comparator: Comparator,
): EvaluationResult {
  const total = expected.length;
  const blank = (verdict: TestVerdict, message?: string): TestEvaluation[] =>
    expected.map((exp, index) => ({ index, verdict, expected: exp, ...(message && index === 0 ? { message } : {}) }));

  if (outcome.kind === 'provider_error') {
    return { status: 'internal_error', passed: 0, total, tests: blank('not_run'), setupError: { message: outcome.message }, providerFailure: true };
  }

  const metrics = { timeMs: outcome.timeMs, memoryKb: outcome.memoryKb };
  const parsed = parseHarnessOutput(outcome.stdout, marker);

  if (!parsed) {
    // O processo morreu antes de emitir o resultado.
    switch (outcome.kind) {
      case 'time_limit':
        return { status: 'time_limit_exceeded', passed: 0, total, tests: blank('time_limit_exceeded'), ...metrics, providerFailure: false };
      case 'memory_limit':
        return {
          status: 'runtime_error', passed: 0, total, tests: blank('runtime_error'), ...metrics, providerFailure: false,
          setupError: { message: 'Memória excedida. Verifique se alguma estrutura está crescendo sem parar.' },
        };
      case 'crashed':
        return {
          status: 'runtime_error', passed: 0, total, tests: blank('runtime_error'), ...metrics, providerFailure: false,
          setupError: { message: tail(outcome.stderr) || outcome.message },
        };
      case 'finished':
        return {
          status: 'internal_error', passed: 0, total, tests: blank('not_run'), ...metrics, providerFailure: true,
          setupError: { message: 'O ambiente de execução não retornou um resultado válido.' },
        };
    }
  }

  if (parsed.setup) {
    const status: SubmissionStatus = parsed.setup.kind === 'module' ? 'runtime_error' : 'compilation_error';
    return {
      status, passed: 0, total, tests: blank('not_run'), ...metrics, providerFailure: false,
      setupError: { message: parsed.setup.message, ...(parsed.setup.line ? { line: parsed.setup.line } : {}) },
    };
  }

  const tests: TestEvaluation[] = expected.map((exp, index) => {
    const r = parsed.results[index];
    if (!r) {
      // Sem resultado: o sandbox cortou a execução neste teste, ou ele foi pulado após um timeout.
      const cutHere = outcome.kind !== 'finished' && index === parsed.results.length;
      if (!cutHere) return { index, verdict: 'not_run', expected: exp };
      if (outcome.kind === 'time_limit') return { index, verdict: 'time_limit_exceeded', expected: exp };
      const message = outcome.kind === 'crashed' ? tail(outcome.stderr) || outcome.message : 'Memória excedida. Verifique se alguma estrutura está crescendo sem parar.';
      return { index, verdict: 'runtime_error', message, expected: exp };
    }
    const io = { ...(r.status !== 'internal' && r.stdout ? { stdout: r.stdout } : {}), ...(r.status !== 'internal' && r.stderr ? { stderr: r.stderr } : {}) };
    const timeMs = r.status !== 'internal' ? r.timeMs : undefined;
    switch (r.status) {
      case 'ok':
        return { index, verdict: compareOutputs(r.value, exp, comparator) ? 'passed' : 'wrong_answer', actual: r.value, expected: exp, timeMs, ...io };
      case 'bad_output':
        return { index, verdict: 'wrong_answer', message: r.message, expected: exp, timeMs, ...io };
      case 'error':
        return { index, verdict: 'runtime_error', message: r.message, expected: exp, timeMs, ...io };
      case 'timeout':
        return { index, verdict: 'time_limit_exceeded', expected: exp, timeMs, ...io };
      case 'internal':
        return { index, verdict: 'internal_error', message: r.message, expected: exp };
    }
  });

  const passed = tests.filter((t) => t.verdict === 'passed').length;
  const firstFailure = tests.find((t) => t.verdict !== 'passed');
  let status: SubmissionStatus = 'accepted';
  if (firstFailure) {
    const v = firstFailure.verdict;
    status = v === 'not_run' || v === 'passed' ? 'internal_error' : VERDICT_TO_STATUS[v];
  }
  const harnessTime = tests.reduce((sum, t) => sum + (t.timeMs ?? 0), 0);
  return {
    status, passed, total, tests,
    timeMs: Math.round(harnessTime) || metrics.timeMs,
    memoryKb: metrics.memoryKb,
    providerFailure: status === 'internal_error',
  };
}

function tail(text: string, max = 1500): string {
  const t = text.trim();
  return t.length > max ? `…${t.slice(-max)}` : t;
}
