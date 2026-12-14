import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import type {
  ChallengeDetail,
  ChallengeExample,
  ChallengeSummary,
  Language,
  LevelWithChallenges,
  RevealedHint,
  SignatureView,
} from '@bts/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { ProgressService } from '../progress/progress.service';
import {
  isLanguage,
  PUBLIC_CHALLENGE_SELECT,
  toLink,
  toSummary,
  type PublicChallengeRow,
} from './challenge.mapper';
import type { ListChallengesQuery } from './challenges.dto';

/** Normaliza para busca sem acento e sem caixa. */
const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

@Injectable()
export class ChallengesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly progress: ProgressService,
  ) {}

  async list(userId: string, query: ListChallengesQuery): Promise<ChallengeSummary[]> {
    const all = await this.progress.challenges(userId);
    const q = query.q ? fold(query.q.trim()) : '';
    return all.filter(
      (c) =>
        (!query.level || c.level.slug === query.level) &&
        (!query.difficulty || c.difficulty === query.difficulty) &&
        (!query.topic || c.primaryTopic.id === query.topic || c.secondaryTopics.some((t) => t.id === query.topic)) &&
        (!query.status || c.progress.status === query.status) &&
        (!q || fold(c.title).includes(q) || String(c.number) === q),
    );
  }

  async levelWithChallenges(userId: string, slug: string): Promise<LevelWithChallenges> {
    const [levels, challenges] = await Promise.all([this.progress.levels(userId), this.progress.challenges(userId)]);
    const level = levels.find((l) => l.slug === slug);
    if (!level) throw new NotFoundException('Nível não encontrado.');
    return { ...level, challenges: challenges.filter((c) => c.level.slug === slug) };
  }

  private async findPublic(slug: string): Promise<PublicChallengeRow> {
    const row = await this.prisma.challenge.findUnique({ where: { slug }, select: PUBLIC_CHALLENGE_SELECT });
    if (!row) throw new NotFoundException('Desafio não encontrado.');
    return row;
  }

  async detail(userId: string, slug: string): Promise<ChallengeDetail> {
    const row = await this.findPublic(slug);
    const [progress, neighbors, levels] = await Promise.all([
      this.prisma.userChallengeProgress.findUnique({ where: { userId_challengeId: { userId, challengeId: row.id } } }),
      this.prisma.challenge.findMany({
        where: { number: { in: [row.number - 1, row.number + 1] } },
        select: { slug: true, number: true, title: true },
      }),
      this.progress.levels(userId),
    ]);

    const hints = row.hints as string[];
    const signature = row.signature as unknown as SignatureView & { comparator?: string };
    const starter = row.starterCode as Partial<Record<Language, string>>;
    const languages = (row.supportedLanguages as string[]).filter(isLanguage);
    const completed = progress?.status === 'completed';
    const linkTo = (number: number) => {
      const n = neighbors.find((c) => c.number === number);
      return n ? toLink(n) : null;
    };

    // Aviso de pré-requisito (nunca bloqueia, PRD §8.1): nível anterior sem nenhum desafio concluído.
    const previousLevel = levels.find((l) => l.order === row.learningLevel.order - 1);
    const prerequisiteWarning =
      previousLevel && previousLevel.publishedChallenges > 0 && previousLevel.completedChallenges === 0
        ? `Este desafio usa ideias da ${previousLevel.name}. Recomendamos resolver alguns desafios de lá antes — mas fique à vontade para tentar!`
        : null;

    return {
      ...toSummary(row, progress),
      story: row.story,
      statement: row.description,
      inputDescription: row.inputDescription,
      outputDescription: row.outputDescription,
      constraints: row.constraints as string[],
      learningObjectives: row.learningObjectives as string[],
      examples: row.examples as unknown as ChallengeExample[],
      signature: { functionName: signature.functionName, params: signature.params, returnType: signature.returnType },
      languages,
      starterCode: Object.fromEntries(languages.map((l) => [l, starter[l] ?? ''])),
      timeLimitSeconds: row.timeLimitSeconds,
      hintCount: hints.length,
      revealedHints: ((progress?.viewedHints ?? []) as number[])
        .filter((i) => i >= 0 && i < hints.length)
        .sort((a, b) => a - b)
        .map((index) => ({ index, text: hints[index]! })),
      solution: completed
        ? { explanation: row.solutionExplanation, timeComplexity: row.timeComplexity, spaceComplexity: row.spaceComplexity }
        : null,
      prerequisiteWarning,
      previous: linkTo(row.number - 1),
      next: linkTo(row.number + 1),
    };
  }

  /**
   * Revela a dica `index`. As dicas são progressivas: só é possível revelar a próxima ainda não vista
   * (ou rever uma já vista). A visualização fica registrada no progresso (PRD §6.7).
   */
  async revealHint(userId: string, slug: string, index: number): Promise<RevealedHint> {
    const row = await this.prisma.challenge.findUnique({ where: { slug }, select: { id: true, hints: true } });
    if (!row) throw new NotFoundException('Desafio não encontrado.');
    const hints = row.hints as string[];
    if (index < 0 || index >= hints.length) throw new NotFoundException('Dica não encontrada.');

    await this.progress.markStarted(userId, row.id);
    const progress = await this.prisma.userChallengeProgress.findUniqueOrThrow({
      where: { userId_challengeId: { userId, challengeId: row.id } },
      select: { viewedHints: true },
    });
    const viewed = new Set(progress.viewedHints as number[]);
    if (!viewed.has(index)) {
      for (let i = 0; i < index; i++) {
        if (!viewed.has(i)) throw new BadRequestException(`Veja a dica ${i + 1} antes da dica ${index + 1}.`);
      }
      await this.prisma.userChallengeProgress.update({
        where: { userId_challengeId: { userId, challengeId: row.id } },
        data: { viewedHints: [...viewed, index] },
      });
    }
    return { index, text: hints[index]! };
  }
}
