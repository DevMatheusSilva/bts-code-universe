/** Rótulos de dificuldade (PRD §8.2). Refletem a complexidade algorítmica, não a da história. */
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Fácil',
  medium: 'Médio',
  hard: 'Difícil',
};

/** Os cinco níveis inspirados nas eras do BTS (PRD §8). A ordem e a contagem são contrato. */
export const LEVELS = [
  { slug: 'debut', order: 1, name: 'Debut Era', totalChallenges: 20 },
  { slug: 'hyyh', order: 2, name: 'HYYH Era', totalChallenges: 25 },
  { slug: 'love-yourself', order: 3, name: 'Love Yourself Era', totalChallenges: 25 },
  { slug: 'map-of-the-soul', order: 4, name: 'Map of the Soul Era', totalChallenges: 20 },
  { slug: 'bts-legend', order: 5, name: 'BTS Legend', totalChallenges: 10 },
] as const;
export type LevelSlug = (typeof LEVELS)[number]['slug'];
export const TOTAL_CHALLENGES = LEVELS.reduce((sum, l) => sum + l.totalChallenges, 0);

/** Linguagens que o produto conhece. Só as configuradas no backend aparecem na UI (PRD §6.4). */
export const LANGUAGES = ['python'] as const;
export type Language = (typeof LANGUAGES)[number];

/** Status normalizados de execução (PRD §6.5). Independentes do provedor (Judge0). */
export const SUBMISSION_STATUSES = [
  'accepted',
  'wrong_answer',
  'runtime_error',
  'time_limit_exceeded',
  'compilation_error',
  'internal_error',
] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  accepted: 'Aceito',
  wrong_answer: 'Resposta incorreta',
  runtime_error: 'Erro de execução',
  time_limit_exceeded: 'Tempo limite excedido',
  compilation_error: 'Erro de compilação',
  internal_error: 'Erro interno',
};

export const PROGRESS_STATUSES = ['not_started', 'in_progress', 'completed'] as const;
export type ProgressStatus = (typeof PROGRESS_STATUSES)[number];
