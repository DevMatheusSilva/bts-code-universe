import { DIFFICULTIES, LEVELS, TOTAL_CHALLENGES, type Difficulty, type Milestone } from '@bts/shared';
import { z } from 'zod';

/**
 * Critérios de conquista configuráveis (PRD §11). Ficam no banco (Achievement.criteria, JSON)
 * e são validados por este schema no seed e na leitura.
 */
export const criteriaSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('completed_count'), count: z.number().int().positive() }),
  z.object({ type: z.literal('completed_difficulty'), difficulty: z.enum(DIFFICULTIES), count: z.number().int().positive() }),
  z.object({ type: z.literal('level_completed'), level: z.enum(LEVELS.map((l) => l.slug) as [string, ...string[]]) }),
  /** Concluir N desafios que tenham algum destes tópicos (principal ou secundário). */
  z.object({ type: z.literal('topic_count'), topics: z.array(z.string()).min(1), count: z.number().int().positive() }),
  /**
   * Concluir TODOS os desafios publicados com estes tópicos — e pelo menos `minimum`, para a conquista
   * não ser liberada cedo demais enquanto o banco ainda está sendo escrito.
   */
  z.object({ type: z.literal('topic_all'), topics: z.array(z.string()).min(1), minimum: z.number().int().positive() }),
  /** Ser aprovada num desafio depois de ter sido reprovada nele. */
  z.object({ type: z.literal('recovered_after_failure') }),
  z.object({ type: z.literal('all_challenges') }),
]);
export type AchievementCriteria = z.infer<typeof criteriaSchema>;

export interface CompletedChallengeFact {
  difficulty: Difficulty;
  level: string;
  topics: string[];
  /** Houve reprovação antes da aprovação. */
  recovered: boolean;
}

export interface LearnerStats {
  completed: CompletedChallengeFact[];
  /** Desafios publicados por tópico (para topic_all). */
  publishedTopics: string[][];
}

export interface CriteriaProgress {
  current: number;
  target: number;
  unlocked: boolean;
}

const hasAny = (topics: string[], wanted: string[]) => topics.some((t) => wanted.includes(t));

export function evaluateCriteria(criteria: AchievementCriteria, stats: LearnerStats): CriteriaProgress {
  const done = stats.completed;
  const result = (current: number, target: number) => ({ current: Math.min(current, target), target, unlocked: current >= target });
  switch (criteria.type) {
    case 'completed_count':
      return result(done.length, criteria.count);
    case 'completed_difficulty':
      return result(done.filter((c) => c.difficulty === criteria.difficulty).length, criteria.count);
    case 'level_completed': {
      const total = LEVELS.find((l) => l.slug === criteria.level)!.totalChallenges;
      return result(done.filter((c) => c.level === criteria.level).length, total);
    }
    case 'topic_count':
      return result(done.filter((c) => hasAny(c.topics, criteria.topics)).length, criteria.count);
    case 'topic_all': {
      const published = stats.publishedTopics.filter((t) => hasAny(t, criteria.topics)).length;
      return result(done.filter((c) => hasAny(c.topics, criteria.topics)).length, Math.max(published, criteria.minimum));
    }
    case 'recovered_after_failure':
      return result(done.some((c) => c.recovered) ? 1 : 0, 1);
    case 'all_challenges':
      return result(done.length, TOTAL_CHALLENGES);
  }
}

/** Marcos de quantidade usados na comemoração e na barra "próximo marco". */
export const COUNT_MILESTONES = [1, 5, 10, 25, 50, TOTAL_CHALLENGES] as const;

export function nextCountMilestone(completedCount: number): { target: number; current: number } | null {
  const target = COUNT_MILESTONES.find((m) => m > completedCount);
  return target ? { target, current: completedCount } : null;
}

/**
 * Marcos atingidos AGORA, ao concluir `justCompleted` (que já está incluído em `stats.completed`).
 */
export function milestonesReached(stats: LearnerStats, justCompleted: CompletedChallengeFact): Milestone[] {
  const out: Milestone[] = [];
  const n = stats.completed.length;
  if (n === 1) out.push({ kind: 'first_challenge' });
  if (n === 5) out.push({ kind: 'completed_5' });
  if (n === 10) out.push({ kind: 'completed_10' });
  if (n === 25) out.push({ kind: 'completed_25' });
  if (n === 50) out.push({ kind: 'completed_50' });
  const ofDifficulty = (d: Difficulty) => stats.completed.filter((c) => c.difficulty === d).length;
  if (justCompleted.difficulty === 'medium' && ofDifficulty('medium') === 1) out.push({ kind: 'first_medium' });
  if (justCompleted.difficulty === 'hard' && ofDifficulty('hard') === 1) out.push({ kind: 'first_hard' });
  const level = LEVELS.find((l) => l.slug === justCompleted.level);
  if (level && stats.completed.filter((c) => c.level === level.slug).length === level.totalChallenges) {
    out.push({ kind: 'level_completed', levelName: level.name });
  }
  if (n === TOTAL_CHALLENGES) out.push({ kind: 'all_completed' });
  return out;
}
