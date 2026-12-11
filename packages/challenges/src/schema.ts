import { DIFFICULTIES, LEVELS } from '@bts/shared';
import { z } from 'zod';
import { isTopicId } from './topics.js';
import { parseType, TypeParseError } from './types.js';

const LEVEL_SLUGS = LEVELS.map((l) => l.slug) as [string, ...string[]];

const nonEmpty = (field: string, min = 1) =>
  z.string().trim().min(min, { message: `${field} não pode ficar vazio` });

const topicId = z.string().refine(isTopicId, { message: 'tópico desconhecido (veja src/topics.ts)' });

const typeString = z.string().superRefine((val, ctx) => {
  try {
    parseType(val);
  } catch (err) {
    ctx.addIssue({ code: 'custom', message: err instanceof TypeParseError ? err.message : String(err) });
  }
});

/** Identificadores Python válidos (e não reservados) para função e parâmetros. */
const PY_KEYWORDS = new Set(
  'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '),
);
const pyIdentifier = z
  .string()
  .regex(/^[a-z_][a-z0-9_]*$/, { message: 'use snake_case' })
  .refine((s) => !PY_KEYWORDS.has(s), { message: 'palavra reservada do Python' });

/**
 * Como comparar a saída do aluno com a esperada:
 * - exact: igualdade estrutural.
 * - unordered: a lista de topo pode vir em qualquer ordem.
 * - unordered_deep: listas de listas em qualquer ordem, inclusive internamente (ex.: combinações).
 * - float: números com tolerância absoluta/relativa de 1e-6.
 */
export const COMPARATORS = ['exact', 'unordered', 'unordered_deep', 'float'] as const;
export type Comparator = (typeof COMPARATORS)[number];

export const signatureSchema = z.object({
  functionName: pyIdentifier,
  params: z
    .array(z.object({ name: pyIdentifier, type: typeString }))
    .min(1, { message: 'a função precisa de pelo menos um parâmetro' }),
  returnType: typeString,
  comparator: z.enum(COMPARATORS).default('exact'),
});
export type Signature = z.infer<typeof signatureSchema>;

/** Argumentos nomeados de uma chamada: { nums: [1, 2], target: 3 }. */
export const argsSchema = z.record(z.string(), z.unknown());
export type TestArgs = z.infer<typeof argsSchema>;

export const exampleSchema = z.object({
  args: argsSchema,
  output: z.unknown(),
  explanation: nonEmpty('explanation', 10),
});

export const hiddenTestSchema = z.object({
  args: argsSchema,
  output: z.unknown(),
  /** Nota interna (ex.: "lista vazia"), nunca exibida. */
  note: z.string().optional(),
  /** Caso grande (desempenho): a força-bruta não é executada nele. */
  large: z.boolean().optional(),
});
export type HiddenTest = z.infer<typeof hiddenTestSchema>;

export const challengeSchema = z.object({
  number: z.number().int().min(1).max(100),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'slug em kebab-case' }),
  title: nonEmpty('title', 5),
  level: z.enum(LEVEL_SLUGS),
  difficulty: z.enum(DIFFICULTIES),
  primaryTopic: topicId,
  secondaryTopics: z.array(topicId).default([]),
  /**
   * Identificador da mecânica algorítmica subjacente (ex.: "count-pairs-with-sum").
   * Deve ser único: evita repetir o mesmo exercício com outra roupagem (PRD §9.1).
   */
  mechanic: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  /** Narrativa ficcional (markdown). */
  story: nonEmpty('story', 80),
  /** Especificação técnica, sem depender da história (markdown). */
  statement: nonEmpty('statement', 40),
  inputDescription: nonEmpty('inputDescription', 10),
  outputDescription: nonEmpty('outputDescription', 10),
  constraints: z.array(nonEmpty('constraint', 3)).min(1),
  learningObjectives: z.array(nonEmpty('learningObjective', 10)).min(1),
  examples: z.array(exampleSchema).min(2, { message: 'pelo menos 2 exemplos' }),
  hints: z.array(nonEmpty('hint', 10)).min(3, { message: 'pelo menos 3 dicas progressivas' }),
  signature: signatureSchema,
  /** Explicação pós-solução (markdown). */
  solutionExplanation: nonEmpty('solutionExplanation', 80),
  timeComplexity: nonEmpty('timeComplexity', 3),
  spaceComplexity: nonEmpty('spaceComplexity', 3),
  /** Limite de CPU por teste, em segundos, no harness. */
  timeLimitSeconds: z.number().positive().max(5).default(2),
});

export type ChallengeDefinition = z.input<typeof challengeSchema>;
export type ChallengeSpec = z.output<typeof challengeSchema>;

/** Ajuda de autoria: tipagem completa ao escrever `challenge.ts`. */
export function defineChallenge(def: ChallengeDefinition): ChallengeDefinition {
  return def;
}
