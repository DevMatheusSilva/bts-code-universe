import type { Difficulty, Language, LevelSlug, ProgressStatus, SubmissionStatus } from './domain.js';

/** Formatos de resposta da API REST. Tudo aqui é seguro para o navegador. */

export interface HealthCheck {
  name: string;
  status: 'up' | 'down' | 'not_configured';
  detail?: string;
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  version: string;
  uptimeSeconds: number;
  checks: HealthCheck[];
}

/** Formato único de erro da API. Nunca contém stack traces ou dados internos. */
export interface ApiErrorBody {
  statusCode: number;
  error: string;
  message: string;
  details?: string[];
  /** Código estável para a interface reagir (ex.: 'youtube_daily_limit'). */
  code?: string;
  path: string;
  timestamp: string;
}

// ── Desafios ────────────────────────────────────────────────────────────────


export interface TopicRef {
  id: string;
  label: string;
}

export interface LevelRef {
  slug: LevelSlug;
  name: string;
  order: number;
}

export interface ChallengeProgressView {
  status: ProgressStatus;
  attempts: number;
  completedAt: string | null;
}

/** Item de listagem. Nunca contém testes ocultos nem solução. */
export interface ChallengeSummary {
  id: string;
  number: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  primaryTopic: TopicRef;
  secondaryTopics: TopicRef[];
  level: LevelRef;
  /** Posição dentro do nível (1..N). */
  order: number;
  /** Resumo curto do enunciado, em texto puro. */
  summary: string;
  progress: ChallengeProgressView;
}

export interface ChallengeExample {
  args: Record<string, unknown>;
  output: unknown;
  explanation: string;
}

export interface SignatureView {
  functionName: string;
  params: { name: string; type: string }[];
  returnType: string;
}

export interface SolutionView {
  explanation: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface RevealedHint {
  index: number;
  text: string;
}

export interface ChallengeDetail extends ChallengeSummary {
  story: string;
  statement: string;
  inputDescription: string;
  outputDescription: string;
  constraints: string[];
  learningObjectives: string[];
  examples: ChallengeExample[];
  signature: SignatureView;
  /** Linguagens suportadas pelo desafio E configuradas no servidor (PRD §6.4). */
  languages: Language[];
  starterCode: Partial<Record<Language, string>>;
  timeLimitSeconds: number;
  hintCount: number;
  /** Dicas já reveladas, em ordem. As demais são pedidas uma a uma. */
  revealedHints: RevealedHint[];
  /** Explicação da solução: só depois de concluir o desafio. */
  solution: SolutionView | null;
  /** Aviso de pré-requisito recomendado (nunca bloqueia). */
  prerequisiteWarning: string | null;
  previous: ChallengeLink | null;
  next: ChallengeLink | null;
}

export interface ChallengeLink {
  slug: string;
  number: number;
  title: string;
}

export interface LevelProgress extends LevelRef {
  description: string;
  /** Meta do nível no currículo (PRD §9). */
  totalChallenges: number;
  /** Quantos já foram publicados no banco. */
  publishedChallenges: number;
  completedChallenges: number;
  status: ProgressStatus;
}

export interface LevelWithChallenges extends LevelProgress {
  challenges: ChallengeSummary[];
}

export interface RecentCompletion {
  challenge: ChallengeLink & { difficulty: Difficulty };
  completedAt: string;
}

export interface ProgressSummary {
  totalChallenges: number;
  publishedChallenges: number;
  completedChallenges: number;
  inProgressChallenges: number;
  /** Percentual sobre o currículo completo (100 desafios). */
  completionPercentage: number;
  currentLevel: LevelRef;
  successfulSubmissions: number;
  totalSubmissions: number;
  /** Dias seguidos (até hoje ou ontem) com pelo menos uma submissão aceita. */
  streakDays: number;
  nextChallenge: ChallengeSummary | null;
  recentCompletions: RecentCompletion[];
  levels: LevelProgress[];
}

// ── Rascunhos ───────────────────────────────────────────────────────────────

export const MAX_SOURCE_CODE_LENGTH = 64 * 1024;

export interface DraftView {
  challengeId: string;
  language: Language;
  sourceCode: string;
  updatedAt: string;
}

export interface SaveDraftRequest {
  language: Language;
  sourceCode: string;
}

// ── Execução ────────────────────────────────────────────────────────────────

export interface ExecutionRequest {
  challengeId: string;
  language: Language;
  sourceCode: string;
}

export type TestVerdictView =
  | 'passed'
  | 'wrong_answer'
  | 'runtime_error'
  | 'time_limit_exceeded'
  | 'internal_error'
  | 'not_run';

/**
 * Resultado de um teste. Testes de exemplo trazem tudo; testes ocultos trazem só o veredito
 * (e, em erros de execução, apenas o tipo da exceção). Entradas, saídas esperadas, prints e
 * mensagens de testes ocultos nunca saem do servidor (PRD §6.5).
 */
export interface TestResultView {
  index: number;
  hidden: boolean;
  verdict: TestVerdictView;
  args?: Record<string, unknown>;
  expected?: unknown;
  actual?: unknown;
  message?: string;
  stdout?: string;
  stderr?: string;
  timeMs?: number;
}

export interface ExecutionResultView {
  mode: 'run' | 'submit';
  status: SubmissionStatus;
  passed: number;
  total: number;
  tests: TestResultView[];
  /** Erro antes de rodar os testes (sintaxe, função ausente, erro ao carregar o módulo). */
  setupError: { message: string; line?: number } | null;
  timeMs: number | null;
  memoryKb: number | null;
  /** Mensagem amigável e encorajadora sobre o resultado. */
  feedback: string;
}

export interface SubmissionOutcome {
  submissionId: string;
  /** Primeira vez que este desafio foi aceito. */
  firstCompletion: boolean;
  progress: ChallengeProgressView;
  /** Explicação da solução, liberada no aceite (PRD §6.8). */
  solution: SolutionView | null;
  nextChallenge: ChallengeLink | null;
  /** Presente só na primeira conclusão do desafio: dispara a comemoração completa. */
  celebration: CelebrationInfo | null;
}

export interface SubmitResultView extends ExecutionResultView {
  mode: 'submit';
  submission: SubmissionOutcome;
}

export interface SubmissionHistoryItem {
  id: string;
  challengeId: string;
  language: Language;
  status: SubmissionStatus;
  passedTests: number;
  totalTests: number;
  executionTimeMs: number | null;
  memoryKb: number | null;
  createdAt: string;
}

export interface SubmissionDetail extends SubmissionHistoryItem {
  sourceCode: string;
}

// ── Conquistas e comemoração ────────────────────────────────────────────────

export interface AchievementView {
  slug: string;
  name: string;
  description: string;
  /** Nome do ícone (mapeado no frontend). */
  icon: string;
  unlocked: boolean;
  unlockedAt: string | null;
  progress: { current: number; target: number };
}

export const MILESTONE_KINDS = [
  'first_challenge',
  'completed_5',
  'completed_10',
  'completed_25',
  'completed_50',
  'first_medium',
  'first_hard',
  'level_completed',
  'all_completed',
] as const;
export type MilestoneKind = (typeof MILESTONE_KINDS)[number];

export interface Milestone {
  kind: MilestoneKind;
  /** Nome do nível, quando kind = level_completed. */
  levelName?: string;
}

/** Dados para a comemoração da primeira conclusão (PRD §7). */
export interface CelebrationInfo {
  challengeTitle: string;
  completedCount: number;
  totalChallenges: number;
  milestones: Milestone[];
  /** Próximo marco de quantidade (5, 10, 25...), ou null quando tudo foi concluído. */
  nextMilestone: { target: number; current: number } | null;
  newAchievements: AchievementView[];
}
