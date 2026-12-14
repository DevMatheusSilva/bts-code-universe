import type { EvaluationResult, TestEvaluation } from '@bts/challenges';
import type { ExecutionResultView, SubmissionStatus, TestResultView } from '@bts/shared';

export interface PublicTestCase {
  args: Record<string, unknown>;
  hidden: boolean;
}

const RUNTIME_HIDDEN_MESSAGE = 'Seu código lançou um erro neste teste oculto.';

/**
 * Só o nome da exceção (ex.: "IndexError"). Procura a primeira linha após os quadros do traceback
 * (que funciona mesmo quando a mensagem foi cortada pelo harness).
 */
export function exceptionType(message: string | undefined): string | null {
  if (!message) return null;
  const line = message
    .split('\n')
    .find((l) => l.trim() && !l.startsWith('Traceback') && !/^\s/.test(l));
  return (line && /^([A-Za-z_][\w.]{0,39})(?::|$)/.exec(line.trim())?.[1]) ?? null;
}

function hiddenView(t: TestEvaluation): TestResultView {
  const view: TestResultView = { index: t.index, hidden: true, verdict: t.verdict };
  if (t.verdict === 'runtime_error') {
    const type = exceptionType(t.message);
    view.message = type ? `${RUNTIME_HIDDEN_MESSAGE} (${type})` : RUNTIME_HIDDEN_MESSAGE;
  }
  return view;
}

function visibleView(t: TestEvaluation, testCase: PublicTestCase): TestResultView {
  return {
    index: t.index,
    hidden: false,
    verdict: t.verdict,
    args: testCase.args,
    expected: t.expected,
    ...(t.actual !== undefined ? { actual: t.actual } : {}),
    ...(t.message ? { message: t.message } : {}),
    ...(t.stdout ? { stdout: t.stdout } : {}),
    ...(t.stderr ? { stderr: t.stderr } : {}),
    ...(t.timeMs !== undefined ? { timeMs: Math.round(t.timeMs * 10) / 10 } : {}),
  };
}

export function feedbackFor(mode: 'run' | 'submit', status: SubmissionStatus, passed: number, total: number): string {
  switch (status) {
    case 'accepted':
      return mode === 'run'
        ? `Todos os ${total} exemplos passaram! Agora envie para testar também os casos ocultos.`
        : `Aceito! Os ${total} testes passaram. Que orgulho! 💜`;
    case 'wrong_answer':
      return passed === 0
        ? 'Nenhum teste passou ainda. Tente simular um exemplo à mão, passo a passo — é aí que as ideias aparecem.'
        : `${passed} / ${total} testes passaram. Você está chegando perto!`;
    case 'runtime_error':
      return 'Seu código lançou um erro durante a execução. A mensagem e a linha indicada mostram onde olhar.';
    case 'time_limit_exceeded':
      return 'Sua solução demorou demais. Existe algum trabalho repetido que dá para evitar?';
    case 'compilation_error':
      return 'O Python não conseguiu ler o código: confira a sintaxe na linha indicada e se o nome da função continua o mesmo.';
    case 'internal_error':
      return 'Algo deu errado do nosso lado ao avaliar. Isso não conta como tentativa — tente de novo.';
  }
}

/**
 * Converte a avaliação interna na resposta pública (PRD §6.5, §14.3).
 * - Exemplos: tudo (entradas, esperado, obtido, prints, erro).
 * - Ocultos: só o veredito; em erro de execução, só o tipo da exceção.
 * - Erros de carga no modo submit: o código da aprendiz roda no mesmo processo que lê as entradas
 *   ocultas, então mensagens livres (traceback, stderr) poderiam vazá-las. Só sai o tipo da exceção.
 */
export function toPublicResult(
  mode: 'run' | 'submit',
  evaluation: EvaluationResult,
  testCases: PublicTestCase[],
): ExecutionResultView {
  const anyHidden = testCases.some((t) => t.hidden);
  let setupError = evaluation.setupError ?? null;
  if (setupError && anyHidden && evaluation.status !== 'compilation_error') {
    const type = exceptionType(setupError.message);
    setupError = {
      message:
        `Seu código encerrou com erro durante a avaliação${type ? ` (${type})` : ''}. ` +
        'Use "Executar" nos exemplos para ver a mensagem completa.',
    };
  }

  return {
    mode,
    status: evaluation.status,
    passed: evaluation.passed,
    total: evaluation.total,
    tests: evaluation.tests.map((t) => (testCases[t.index]?.hidden ? hiddenView(t) : visibleView(t, testCases[t.index]!))),
    setupError,
    timeMs: evaluation.timeMs ?? null,
    memoryKb: evaluation.memoryKb ?? null,
    feedback: feedbackFor(mode, evaluation.status, evaluation.passed, evaluation.total),
  };
}
