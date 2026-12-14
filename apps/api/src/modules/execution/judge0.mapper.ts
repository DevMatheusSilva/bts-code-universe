import type { ExecutionOutcome } from '@bts/challenges';

/** Resposta de GET /submissions/:token (com base64_encoded=true). */
export interface Judge0Submission {
  token?: string;
  status?: { id: number; description: string };
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  time?: string | null;
  memory?: number | null;
  exit_code?: number | null;
  exit_signal?: number | null;
}

/** Status do Judge0 CE 1.13 (GET /statuses). */
export const JUDGE0_STATUS = {
  IN_QUEUE: 1,
  PROCESSING: 2,
  ACCEPTED: 3,
  WRONG_ANSWER: 4,
  TIME_LIMIT_EXCEEDED: 5,
  COMPILATION_ERROR: 6,
  // 7..12: erros de execução (SIGSEGV, SIGXFSZ, SIGFPE, SIGABRT, NZEC, outros)
  RUNTIME_ERROR_FIRST: 7,
  RUNTIME_ERROR_LAST: 12,
  INTERNAL_ERROR: 13,
  EXEC_FORMAT_ERROR: 14,
} as const;

export function decodeBase64(value: string | null | undefined): string {
  if (!value) return '';
  return Buffer.from(value, 'base64').toString('utf8');
}

/**
 * Traduz o resultado do Judge0 para o ExecutionOutcome neutro.
 * Retorna `null` enquanto a submissão ainda está na fila ou executando.
 */
export function mapJudge0Submission(sub: Judge0Submission, memoryLimitKb: number): ExecutionOutcome | null {
  const id = sub.status?.id;
  if (id === undefined) return { kind: 'provider_error', message: 'Resposta do Judge0 sem status.' };
  if (id === JUDGE0_STATUS.IN_QUEUE || id === JUDGE0_STATUS.PROCESSING) return null;

  const stdout = decodeBase64(sub.stdout);
  const stderr = decodeBase64(sub.stderr);
  const timeMs = sub.time != null && !Number.isNaN(Number(sub.time)) ? Math.round(Number(sub.time) * 1000) : undefined;
  const memoryKb = typeof sub.memory === 'number' ? sub.memory : undefined;
  const io = { stdout, stderr, timeMs, memoryKb };

  // 4 (Wrong Answer) só acontece quando enviamos expected_output — nunca enviamos, mas tratamos como término normal.
  if (id === JUDGE0_STATUS.ACCEPTED || id === JUDGE0_STATUS.WRONG_ANSWER) return { kind: 'finished', ...io };
  if (id === JUDGE0_STATUS.TIME_LIMIT_EXCEEDED) return { kind: 'time_limit', ...io };
  if (id === JUDGE0_STATUS.COMPILATION_ERROR) {
    return { kind: 'crashed', ...io, stderr: stderr || decodeBase64(sub.compile_output), message: 'Erro de compilação.' };
  }
  if (id >= JUDGE0_STATUS.RUNTIME_ERROR_FIRST && id <= JUDGE0_STATUS.RUNTIME_ERROR_LAST) {
    // O isolate mata o processo ao estourar a memória; o Judge0 relata como erro de execução.
    if (memoryKb !== undefined && memoryKb >= memoryLimitKb * 0.95) return { kind: 'memory_limit', ...io };
    return { kind: 'crashed', ...io, message: sub.status?.description ?? 'Erro de execução.' };
  }
  // 13 (Internal Error), 14 (Exec Format Error) e desconhecidos: problema de infraestrutura.
  // O detalhe técnico (judge0FailureDetail) vai só para o log, nunca para a aprendiz.
  return {
    kind: 'provider_error',
    message: 'O ambiente de execução (Judge0) falhou ao rodar o código. Isso não conta como tentativa: tente de novo em instantes.',
  };
}

/** Detalhe técnico de uma falha do Judge0, para log. */
export function judge0FailureDetail(sub: Judge0Submission): string {
  return (decodeBase64(sub.message) || sub.status?.description || `status ${sub.status?.id ?? '?'}`).trim().slice(0, 300);
}
