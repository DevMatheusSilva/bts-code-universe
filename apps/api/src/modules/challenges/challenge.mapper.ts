import { isTopicId, TOPICS } from '@bts/challenges';
import {
  LANGUAGES,
  LEVELS,
  type ChallengeLink,
  type ChallengeProgressView,
  type ChallengeSummary,
  type Language,
  type LevelRef,
  type LevelSlug,
  type TopicRef,
} from '@bts/shared';
import type { Challenge, LearningLevel, UserChallengeProgress } from '../../generated/prisma/client';

/**
 * Campos do desafio que podem sair pela API pública. `referenceSolution` e os casos de teste
 * NÃO estão aqui: os serviços públicos selecionam só estes campos no banco (defesa em profundidade).
 */
export const PUBLIC_CHALLENGE_SELECT = {
  id: true,
  number: true,
  slug: true,
  title: true,
  story: true,
  description: true,
  difficulty: true,
  primaryTopic: true,
  secondaryTopics: true,
  order: true,
  inputDescription: true,
  outputDescription: true,
  constraints: true,
  learningObjectives: true,
  examples: true,
  hints: true,
  signature: true,
  starterCode: true,
  solutionExplanation: true,
  timeComplexity: true,
  spaceComplexity: true,
  supportedLanguages: true,
  timeLimitSeconds: true,
  learningLevel: { select: { slug: true, name: true, order: true } },
} as const;

export type PublicChallengeRow = Pick<
  Challenge,
  | 'id' | 'number' | 'slug' | 'title' | 'story' | 'description' | 'difficulty' | 'primaryTopic' | 'secondaryTopics'
  | 'order' | 'inputDescription' | 'outputDescription' | 'constraints' | 'learningObjectives' | 'examples' | 'hints'
  | 'signature' | 'starterCode' | 'solutionExplanation' | 'timeComplexity' | 'spaceComplexity' | 'supportedLanguages'
  | 'timeLimitSeconds'
> & { learningLevel: Pick<LearningLevel, 'slug' | 'name' | 'order'> };

export const SUMMARY_SELECT = {
  id: true,
  number: true,
  slug: true,
  title: true,
  description: true,
  difficulty: true,
  primaryTopic: true,
  secondaryTopics: true,
  order: true,
  learningLevel: { select: { slug: true, name: true, order: true } },
} as const;

export type SummaryRow = Pick<
  Challenge,
  'id' | 'number' | 'slug' | 'title' | 'description' | 'difficulty' | 'primaryTopic' | 'secondaryTopics' | 'order'
> & { learningLevel: Pick<LearningLevel, 'slug' | 'name' | 'order'> };

export type ProgressRow = Pick<UserChallengeProgress, 'status' | 'attempts' | 'completedAt'>;

export function topicRef(id: string): TopicRef {
  return { id, label: isTopicId(id) ? TOPICS[id].label : id };
}

export function levelRef(level: Pick<LearningLevel, 'slug' | 'name' | 'order'>): LevelRef {
  return { slug: level.slug as LevelSlug, name: level.name, order: level.order };
}

export function progressView(row: ProgressRow | undefined | null): ChallengeProgressView {
  if (!row) return { status: 'not_started', attempts: 0, completedAt: null };
  return { status: row.status, attempts: row.attempts, completedAt: row.completedAt?.toISOString() ?? null };
}

/** Primeiro parágrafo do enunciado, sem marcação markdown, com no máximo ~180 caracteres. */
export function plainSummary(markdown: string, max = 180): string {
  const firstParagraph = markdown.trim().split(/\n\s*\n/)[0] ?? '';
  const text = firstParagraph
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]*)\*\*/g, '$1')
    .replace(/[*_>#]/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ') > max * 0.6 ? cut.lastIndexOf(' ') : max).replace(/[,.;:]$/, '')}…`;
}

export function toSummary(row: SummaryRow, progress?: ProgressRow | null): ChallengeSummary {
  return {
    id: row.id,
    number: row.number,
    slug: row.slug,
    title: row.title,
    difficulty: row.difficulty,
    primaryTopic: topicRef(row.primaryTopic),
    secondaryTopics: (row.secondaryTopics as string[]).map(topicRef),
    level: levelRef(row.learningLevel),
    order: row.order,
    summary: plainSummary(row.description),
    progress: progressView(progress),
  };
}

export function toLink(row: Pick<Challenge, 'slug' | 'number' | 'title'>): ChallengeLink {
  return { slug: row.slug, number: row.number, title: row.title };
}

export function isLanguage(value: string): value is Language {
  return (LANGUAGES as readonly string[]).includes(value);
}

export function levelBySlug(slug: string) {
  return LEVELS.find((l) => l.slug === slug);
}
