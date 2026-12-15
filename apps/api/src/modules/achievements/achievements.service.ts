import { Injectable, Logger } from '@nestjs/common';
import { TOTAL_CHALLENGES, type AchievementView, type CelebrationInfo, type Difficulty } from '@bts/shared';
import { PrismaService } from '../../prisma/prisma.service';
import {
  criteriaSchema,
  evaluateCriteria,
  milestonesReached,
  nextCountMilestone,
  type CompletedChallengeFact,
  type LearnerStats,
} from './achievement-rules';

interface AchievementRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  criteria: unknown;
}

@Injectable()
export class AchievementsService {
  private readonly logger = new Logger(AchievementsService.name);

  constructor(private readonly prisma: PrismaService) {}

  private async stats(userId: string): Promise<{ stats: LearnerStats; byChallenge: Map<string, CompletedChallengeFact> }> {
    const [completed, published] = await Promise.all([
      this.prisma.userChallengeProgress.findMany({
        where: { userId, status: 'completed' },
        select: {
          challengeId: true,
          failedBeforeAccepted: true,
          challenge: { select: { difficulty: true, primaryTopic: true, secondaryTopics: true, learningLevel: { select: { slug: true } } } },
        },
      }),
      this.prisma.challenge.findMany({ select: { primaryTopic: true, secondaryTopics: true } }),
    ]);
    const byChallenge = new Map<string, CompletedChallengeFact>(
      completed.map((p) => [
        p.challengeId,
        {
          difficulty: p.challenge.difficulty as Difficulty,
          level: p.challenge.learningLevel.slug,
          topics: [p.challenge.primaryTopic, ...(p.challenge.secondaryTopics as string[])],
          recovered: p.failedBeforeAccepted,
        },
      ]),
    );
    return {
      stats: { completed: [...byChallenge.values()], publishedTopics: published.map((c) => [c.primaryTopic, ...(c.secondaryTopics as string[])]) },
      byChallenge,
    };
  }

  private async catalog(): Promise<AchievementRow[]> {
    return this.prisma.achievement.findMany({ orderBy: { order: 'asc' } });
  }

  /** Avalia todas as conquistas, grava as recém-liberadas e devolve a visão completa + as novas. */
  async sync(userId: string, precomputed?: LearnerStats): Promise<{ all: AchievementView[]; unlockedNow: AchievementView[] }> {
    const [catalog, existing, stats] = await Promise.all([
      this.catalog(),
      this.prisma.userAchievement.findMany({ where: { userId }, select: { achievementId: true, unlockedAt: true } }),
      precomputed ? Promise.resolve(precomputed) : this.stats(userId).then((s) => s.stats),
    ]);
    const unlockedAt = new Map(existing.map((e) => [e.achievementId, e.unlockedAt]));
    const now = new Date();
    const toCreate: string[] = [];

    const all = catalog.map((a): AchievementView => {
      const parsed = criteriaSchema.safeParse(a.criteria);
      if (!parsed.success) {
        this.logger.error(`Critério inválido na conquista ${a.slug}: ${parsed.error.message}`);
        return view(a, { current: 0, target: 1 }, unlockedAt.get(a.id) ?? null);
      }
      const progress = evaluateCriteria(parsed.data, stats);
      let at = unlockedAt.get(a.id) ?? null;
      // Uma conquista já liberada nunca é retirada (PRD §11.1), mesmo se o critério mudar.
      if (!at && progress.unlocked) {
        at = now;
        toCreate.push(a.id);
      }
      return view(a, { current: progress.current, target: progress.target }, at);
    });

    // upsert, porque o SQLite não tem createMany com skipDuplicates: sincronizações simultâneas não duplicam.
    for (const achievementId of toCreate) {
      await this.prisma.userAchievement.upsert({
        where: { userId_achievementId: { userId, achievementId } },
        update: {},
        create: { userId, achievementId, unlockedAt: now },
      });
    }
    const created = new Set(toCreate);
    return { all, unlockedNow: all.filter((a) => created.has(catalog.find((c) => c.slug === a.slug)!.id)) };
  }

  async list(userId: string): Promise<AchievementView[]> {
    return (await this.sync(userId)).all;
  }

  async unlocked(userId: string): Promise<AchievementView[]> {
    return (await this.sync(userId)).all
      .filter((a) => a.unlocked)
      .sort((a, b) => (b.unlockedAt ?? '').localeCompare(a.unlockedAt ?? ''));
  }

  /** Comemoração da primeira conclusão de um desafio: marcos atingidos, próximo marco e conquistas novas. */
  async celebrate(userId: string, challengeId: string, challengeTitle: string): Promise<CelebrationInfo> {
    const { stats, byChallenge } = await this.stats(userId);
    const just = byChallenge.get(challengeId);
    const { unlockedNow } = await this.sync(userId, stats);
    const count = stats.completed.length;
    return {
      challengeTitle,
      completedCount: count,
      totalChallenges: TOTAL_CHALLENGES,
      milestones: just ? milestonesReached(stats, just) : [],
      nextMilestone: nextCountMilestone(count),
      newAchievements: unlockedNow,
    };
  }
}

function view(a: AchievementRow, progress: { current: number; target: number }, unlockedAt: Date | null): AchievementView {
  return {
    slug: a.slug,
    name: a.name,
    description: a.description,
    icon: a.icon,
    unlocked: unlockedAt !== null,
    unlockedAt: unlockedAt?.toISOString() ?? null,
    progress: unlockedAt ? { current: progress.target, target: progress.target } : progress,
  };
}
