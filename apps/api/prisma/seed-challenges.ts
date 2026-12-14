import { pythonStarterCode, type ChallengeSpec } from '@bts/challenges';
import { readContentBundle, type BundledChallenge, type ContentBundle } from '@bts/challenges/content';
import { LEVELS } from '@bts/shared';
import { Prisma, type PrismaClient } from '../src/generated/prisma/client';

/** Conteúdo já validado pelo schema Zod: seguro como JSON. */
const json = (value: unknown) => value as Prisma.InputJsonValue;

export interface ChallengeSeedReport {
  created: string[];
  updated: string[];
  unchanged: string[];
  /** Desafios no banco que não existem mais no conteúdo (mantidos para não apagar progresso). */
  orphaned: string[];
}

export class ChallengeSeedError extends Error {}

/** Primeiro número global de cada nível: debut 1, hyyh 21, love-yourself 46... */
const LEVEL_START = new Map<string, number>();
{
  let next = 1;
  for (const level of LEVELS) {
    LEVEL_START.set(level.slug, next);
    next += level.totalChallenges;
  }
}

/** Posição do desafio dentro do nível, derivada do número global. Recusa números fora da faixa do nível. */
export function orderInLevel(spec: Pick<ChallengeSpec, 'number' | 'level' | 'slug'>): number {
  const level = LEVELS.find((l) => l.slug === spec.level);
  const start = LEVEL_START.get(spec.level);
  if (!level || start === undefined) throw new ChallengeSeedError(`${spec.slug}: nível desconhecido "${spec.level}"`);
  const order = spec.number - start + 1;
  if (order < 1 || order > level.totalChallenges) {
    throw new ChallengeSeedError(
      `${spec.slug}: o número ${spec.number} não pertence ao nível ${level.name} (${start}–${start + level.totalChallenges - 1})`,
    );
  }
  return order;
}

function challengeData(ch: BundledChallenge, learningLevelId: string) {
  const { spec } = ch;
  return {
    number: spec.number,
    slug: spec.slug,
    title: spec.title,
    story: spec.story.trim(),
    description: spec.statement.trim(),
    difficulty: spec.difficulty,
    primaryTopic: spec.primaryTopic,
    secondaryTopics: spec.secondaryTopics,
    learningLevelId,
    order: orderInLevel(spec),
    inputDescription: spec.inputDescription,
    outputDescription: spec.outputDescription,
    constraints: spec.constraints,
    learningObjectives: spec.learningObjectives,
    examples: json(spec.examples.map((e) => ({ args: e.args, output: e.output ?? null, explanation: e.explanation }))),
    hints: json(spec.hints),
    signature: json(spec.signature),
    starterCode: json({ python: pythonStarterCode(spec.signature) }),
    referenceSolution: json({ python: ch.reference }),
    solutionExplanation: spec.solutionExplanation.trim(),
    timeComplexity: spec.timeComplexity,
    spaceComplexity: spec.spaceComplexity,
    supportedLanguages: ['python'],
    timeLimitSeconds: spec.timeLimitSeconds,
    contentHash: ch.contentHash,
  };
}

function testCaseRows(ch: BundledChallenge) {
  const visible = ch.spec.examples.map((e) => ({ args: e.args, output: e.output, isHidden: false }));
  const hidden = ch.hiddenTests.map((t) => ({ args: t.args, output: t.output, isHidden: true }));
  // Saída esperada `None` precisa ser gravada como JSON null (Prisma.JsonNull), não como "sem valor".
  return [...visible, ...hidden].map((row, order) => ({
    input: json(row.args),
    expectedOutput: row.output === null || row.output === undefined ? Prisma.JsonNull : json(row.output),
    isHidden: row.isHidden,
    order,
  }));
}

/**
 * Sincroniza o banco de desafios com o bundle de conteúdo. Idempotente: só reescreve desafios
 * cujo hash mudou. Nunca apaga desafios (nem o progresso ligado a eles).
 */
export async function seedChallenges(prisma: PrismaClient, bundle: ContentBundle = readContentBundle()): Promise<ChallengeSeedReport> {
  const report: ChallengeSeedReport = { created: [], updated: [], unchanged: [], orphaned: [] };
  const levels = new Map((await prisma.learningLevel.findMany()).map((l) => [l.slug, l.id]));

  // Valida tudo antes de escrever qualquer coisa: um desafio inválido recusa o lote inteiro.
  for (const ch of bundle.challenges) {
    orderInLevel(ch.spec);
    if (!levels.has(ch.spec.level)) throw new ChallengeSeedError(`${ch.spec.slug}: nível "${ch.spec.level}" não existe no banco (rode o seed de níveis antes).`);
  }

  const existing = await prisma.challenge.findMany({ select: { id: true, slug: true, number: true, contentHash: true } });
  const bySlug = new Map(existing.map((c) => [c.slug, c]));
  const byNumber = new Map(existing.map((c) => [c.number, c]));

  for (const ch of bundle.challenges) {
    const { slug, number } = ch.spec;
    const current = bySlug.get(slug);
    const numberOwner = byNumber.get(number);
    if (numberOwner && numberOwner.slug !== slug) {
      throw new ChallengeSeedError(`O número ${number} já pertence a "${numberOwner.slug}" no banco; não é possível atribuí-lo a "${slug}".`);
    }

    if (current?.contentHash === ch.contentHash) {
      report.unchanged.push(slug);
      continue;
    }

    const data = challengeData(ch, levels.get(ch.spec.level)!);
    const rows = testCaseRows(ch);
    await prisma.$transaction(async (tx) => {
      const saved = current
        ? await tx.challenge.update({ where: { id: current.id }, data })
        : await tx.challenge.create({ data });
      await tx.testCase.deleteMany({ where: { challengeId: saved.id } });
      await tx.testCase.createMany({ data: rows.map((r) => ({ ...r, challengeId: saved.id })) });
    });
    (current ? report.updated : report.created).push(slug);
  }

  const bundled = new Set(bundle.challenges.map((c) => c.spec.slug));
  report.orphaned = existing.filter((c) => !bundled.has(c.slug)).map((c) => c.slug);
  return report;
}
