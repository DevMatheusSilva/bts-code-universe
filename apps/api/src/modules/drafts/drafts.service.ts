import { Injectable, NotFoundException } from '@nestjs/common';
import type { DraftView, Language } from '@bts/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { ProgressService } from '../progress/progress.service';

@Injectable()
export class DraftsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly progress: ProgressService,
  ) {}

  private async starterCode(challengeId: string, language: Language): Promise<string> {
    const challenge = await this.prisma.challenge.findUnique({ where: { id: challengeId }, select: { starterCode: true } });
    if (!challenge) throw new NotFoundException('Desafio não encontrado.');
    return (challenge.starterCode as Partial<Record<Language, string>>)[language] ?? '';
  }

  /** Rascunho salvo, ou null se a aprendiz ainda não escreveu nada neste desafio. */
  async get(userId: string, challengeId: string, language: Language): Promise<DraftView | null> {
    await this.starterCode(challengeId, language); // 404 para desafio inexistente
    const draft = await this.prisma.codeDraft.findUnique({
      where: { userId_challengeId_language: { userId, challengeId, language } },
    });
    return draft ? toView(draft) : null;
  }

  async save(userId: string, challengeId: string, language: Language, sourceCode: string): Promise<DraftView> {
    const starter = await this.starterCode(challengeId, language);
    const draft = await this.prisma.codeDraft.upsert({
      where: { userId_challengeId_language: { userId, challengeId, language } },
      update: { sourceCode },
      create: { userId, challengeId, language, sourceCode },
    });
    // Escrever algo diferente do código inicial conta como "desafio iniciado".
    if (sourceCode.trim() !== starter.trim()) await this.progress.markStarted(userId, challengeId);
    return toView(draft);
  }
}

function toView(d: { challengeId: string; language: string; sourceCode: string; updatedAt: Date }): DraftView {
  return { challengeId: d.challengeId, language: d.language as Language, sourceCode: d.sourceCode, updatedAt: d.updatedAt.toISOString() };
}
