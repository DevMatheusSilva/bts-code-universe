import { describe, expect, it } from 'vitest';
import { TOPICS } from '@bts/challenges';
import { ACHIEVEMENT_CATALOG } from './achievement-catalog';
import { criteriaSchema, evaluateCriteria, milestonesReached, nextCountMilestone, type CompletedChallengeFact, type LearnerStats } from './achievement-rules';

const fact = (over: Partial<CompletedChallengeFact> = {}): CompletedChallengeFact => ({ difficulty: 'easy', level: 'debut', topics: ['arrays'], recovered: false, ...over });
const stats = (completed: CompletedChallengeFact[], publishedTopics: string[][] = []): LearnerStats => ({ completed, publishedTopics });

describe('catálogo de conquistas', () => {
  it('tem slugs únicos, critérios válidos e só tópicos que existem', () => {
    expect(new Set(ACHIEVEMENT_CATALOG.map((a) => a.slug)).size).toBe(ACHIEVEMENT_CATALOG.length);
    for (const a of ACHIEVEMENT_CATALOG) {
      expect(() => criteriaSchema.parse(a.criteria)).not.toThrow();
      if ('topics' in a.criteria) for (const t of a.criteria.topics) expect(Object.keys(TOPICS)).toContain(t);
    }
    expect(ACHIEVEMENT_CATALOG).toHaveLength(13);
  });
});

describe('evaluateCriteria', () => {
  it('conta conclusões e dificuldade', () => {
    expect(evaluateCriteria({ type: 'completed_count', count: 5 }, stats([fact(), fact()]))).toEqual({ current: 2, target: 5, unlocked: false });
    expect(evaluateCriteria({ type: 'completed_difficulty', difficulty: 'easy', count: 2 }, stats([fact(), fact(), fact({ difficulty: 'hard' })]))).toMatchObject({ current: 2, unlocked: true });
  });

  it('nível concluído exige a meta do currículo, não só os publicados', () => {
    const three = stats([fact(), fact(), fact()]);
    expect(evaluateCriteria({ type: 'level_completed', level: 'debut' }, three)).toEqual({ current: 3, target: 20, unlocked: false });
  });

  it('topic_all respeita o mínimo enquanto o banco cresce', () => {
    const s = stats([fact({ topics: ['bst'] })], [['bst'], ['arrays']]);
    expect(evaluateCriteria({ type: 'topic_all', topics: ['bst'], minimum: 8 }, s)).toEqual({ current: 1, target: 8, unlocked: false });
    const many = Array.from({ length: 9 }, () => ['bst']);
    expect(evaluateCriteria({ type: 'topic_all', topics: ['bst'], minimum: 8 }, stats(many.map((t) => fact({ topics: t })), many))).toMatchObject({ target: 9, unlocked: true });
  });

  it('Debugging Queen depende de ter se recuperado de uma reprovação', () => {
    expect(evaluateCriteria({ type: 'recovered_after_failure' }, stats([fact()])).unlocked).toBe(false);
    expect(evaluateCriteria({ type: 'recovered_after_failure' }, stats([fact({ recovered: true })])).unlocked).toBe(true);
  });
});

describe('marcos', () => {
  it('primeira conclusão e primeiro médio', () => {
    const just = fact({ difficulty: 'medium' });
    expect(milestonesReached(stats([just]), just).map((m) => m.kind)).toEqual(['first_challenge', 'first_medium']);
  });

  it('quinta conclusão', () => {
    const list = Array.from({ length: 5 }, () => fact());
    expect(milestonesReached(stats(list), list[4]!).map((m) => m.kind)).toEqual(['completed_5']);
  });

  it('nível concluído traz o nome do nível', () => {
    const list = Array.from({ length: 20 }, () => fact());
    expect(milestonesReached(stats(list), list[19]!)).toContainEqual({ kind: 'level_completed', levelName: 'Debut Era' });
  });

  it('próximo marco de quantidade', () => {
    expect(nextCountMilestone(0)).toEqual({ target: 1, current: 0 });
    expect(nextCountMilestone(3)).toEqual({ target: 5, current: 3 });
    expect(nextCountMilestone(100)).toBeNull();
  });
});
