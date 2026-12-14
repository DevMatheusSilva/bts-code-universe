import { Injectable } from '@nestjs/common';
import {
  TOTAL_CHALLENGES,
  type ChallengeSummary,
  type LevelProgress,
  type ProgressStatus,
  type ProgressSummary,
  type RecentCompletion,
} from '@bts/shared';
import { AppConfigService } from '../../config/app-config.service';
import { PrismaService } from '../../prisma/prisma.service';
import { levelRef, SUMMARY_SELECT, toLink, toSummary, type ProgressRow, type SummaryRow } from '../challenges/challenge.mapper';

type ProgressMap = Map<string, ProgressRow>;

/** Dias consecutivos (terminando hoje ou ontem) presentes no conjunto de dias "AAAA-MM-DD". */
export function computeStreak(days: Set<string>, today: string): number {
  const step = (day: string, delta: number) => {
    const d = new Date(`${day}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
  };
  let cursor = days.has(today) ? today : step(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor = step(cursor, -1);
  }
  return streak;
}

/** Próximo desafio recomendado: o primeiro não concluído na ordem da trilha (após `afterNumber`, com volta ao início). */
export function pickNext<T extends { id: string; number: number }>(ordered: T[], progress: ProgressMap, afterNumber?: number): T | null {
  const open = ordered.filter((c) => progress.get(c.id)?.status !== 'completed');
  if (afterNumber === undefined) return open[0] ?? null;
  return open.find((c) => c.number > afterNumber) ?? open.find((c) => c.number !== afterNumber) ?? null;
}

@Injectable()
export class ProgressService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfigService,
  ) {}

  async progressMap(userId: string): Promise<ProgressMap> {
    const rows = await this.prisma.userChallengeProgress.findMany({
      where: { userId },
      select: { challengeId: true, status: true, attempts: true, completedAt: true },
    });
    return new Map(rows.map((r) => [r.challengeId, r]));
  }

  private orderedChallenges(): Promise<SummaryRow[]> {
    return this.prisma.challenge.findMany({ select: SUMMARY_SELECT, orderBy: { number: 'asc' } });
  }

  async challenges(userId: string): Promise<ChallengeSummary[]> {
    const [rows, progress] = await Promise.all([this.orderedChallenges(), this.progressMap(userId)]);
    return rows.map((r) => toSummary(r, progress.get(r.id)));
  }

  async levels(userId: string): Promise<LevelProgress[]> {
    const [levels, rows, progress] = await Promise.all([
      this.prisma.learningLevel.findMany({ orderBy: { order: 'asc' } }),
      this.prisma.challenge.findMany({ select: { id: true, learningLevelId: true } }),
      this.progressMap(userId),
    ]);
    return levels.map((level) => {
      const own = rows.filter((r) => r.learningLevelId === level.id);
      const completed = own.filter((r) => progress.get(r.id)?.status === 'completed').length;
      const started = own.some((r) => progress.has(r.id));
      const status: ProgressStatus = completed >= level.totalChallenges ? 'completed' : started ? 'in_progress' : 'not_started';
      return {
        ...levelRef(level),
        description: level.description,
        totalChallenges: level.totalChallenges,
        publishedChallenges: own.length,
        completedChallenges: completed,
        status,
      };
    });
  }

  async recent(userId: string, limit = 5): Promise<RecentCompletion[]> {
    const rows = await this.prisma.userChallengeProgress.findMany({
      where: { userId, status: 'completed', completedAt: { not: null } },
      orderBy: { completedAt: 'desc' },
      take: limit,
      select: { completedAt: true, challenge: { select: { slug: true, number: true, title: true, difficulty: true } } },
    });
    return rows.map((r) => ({
      challenge: { ...toLink(r.challenge), difficulty: r.challenge.difficulty },
      completedAt: r.completedAt!.toISOString(),
    }));
  }

  async nextChallenge(userId: string, afterNumber?: number): Promise<ChallengeSummary | null> {
    const [rows, progress] = await Promise.all([this.orderedChallenges(), this.progressMap(userId)]);
    const next = pickNext(rows, progress, afterNumber);
    return next ? toSummary(next, progress.get(next.id)) : null;
  }

  async summary(userId: string): Promise<ProgressSummary> {
    const [levels, rows, progress, recentCompletions, submissionCounts, acceptedDates] = await Promise.all([
      this.levels(userId),
      this.orderedChallenges(),
      this.progressMap(userId),
      this.recent(userId),
      this.prisma.submission.groupBy({ by: ['status'], where: { userId }, _count: { _all: true } }),
      this.prisma.submission.findMany({ where: { userId, status: 'accepted' }, select: { createdAt: true } }),
    ]);

    const statuses = [...progress.values()].map((p) => p.status);
    const completed = statuses.filter((s) => s === 'completed').length;
    const inProgress = statuses.filter((s) => s === 'in_progress').length;
    const current = levels.find((l) => l.completedChallenges < l.totalChallenges) ?? levels[levels.length - 1]!;
    const next = pickNext(rows, progress);

    const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: this.config.get('APP_TIMEZONE') });
    const days = new Set(acceptedDates.map((s) => dayKey.format(s.createdAt)));

    return {
      totalChallenges: TOTAL_CHALLENGES,
      publishedChallenges: rows.length,
      completedChallenges: completed,
      inProgressChallenges: inProgress,
      completionPercentage: Math.round((completed / TOTAL_CHALLENGES) * 1000) / 10,
      currentLevel: { slug: current.slug, name: current.name, order: current.order },
      successfulSubmissions: submissionCounts.find((c) => c.status === 'accepted')?._count._all ?? 0,
      totalSubmissions: submissionCounts.reduce((sum, c) => sum + c._count._all, 0),
      streakDays: computeStreak(days, dayKey.format(new Date())),
      nextChallenge: next ? toSummary(next, progress.get(next.id)) : null,
      recentCompletions,
      levels,
    };
  }

  /** Marca o desafio como iniciado (se ainda não houver progresso). Nunca rebaixa um desafio concluído. */
  async markStarted(userId: string, challengeId: string): Promise<void> {
    await this.prisma.userChallengeProgress.upsert({
      where: { userId_challengeId: { userId, challengeId } },
      update: {},
      create: { userId, challengeId, status: 'in_progress', viewedHints: [] },
    });
  }
}
