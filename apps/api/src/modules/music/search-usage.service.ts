import { Injectable } from '@nestjs/common';
import type { SearchUsage } from '@bts/shared';
import { AppConfigService } from '../../config/app-config.service';
import { PrismaService } from '../../prisma/prisma.service';

/** O Google zera a cota da YouTube Data API à meia-noite no horário do Pacífico. */
export const QUOTA_TIMEZONE = 'America/Los_Angeles';

export function quotaDay(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: QUOTA_TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function offsetMinutes(at: Date, timeZone: string): number {
  const name = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' }).formatToParts(at).find((p) => p.type === 'timeZoneName')?.value ?? 'GMT';
  const m = /GMT([+-])(\d{2}):(\d{2})/.exec(name);
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0;
}

/** Instante da próxima meia-noite no fuso da cota (considera horário de verão). */
export function nextQuotaReset(now: Date): Date {
  const [y, mo, d] = quotaDay(now).split('-').map(Number) as [number, number, number];
  const midnightUtc = Date.UTC(y, mo - 1, d + 1);
  let guess = midnightUtc - offsetMinutes(new Date(midnightUtc), QUOTA_TIMEZONE) * 60_000;
  guess = midnightUtc - offsetMinutes(new Date(guess), QUOTA_TIMEZONE) * 60_000;
  return new Date(guess);
}

/**
 * Limite diário de pesquisas na YouTube Data API (padrão 80 = 8.000 das 10.000 unidades gratuitas).
 * A vaga é reservada de forma atômica no banco ANTES de chamar o YouTube: sobrevive a reinícios e não
 * deixa passar do limite nem com pesquisas simultâneas.
 */
@Injectable()
export class SearchUsageService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfigService,
  ) {}

  get limit(): number {
    return this.config.get('YOUTUBE_DAILY_SEARCH_LIMIT');
  }

  /** Tenta reservar uma pesquisa. Retorna false se o limite do dia já foi atingido. */
  async tryReserve(now = new Date()): Promise<boolean> {
    if (this.limit <= 0) return false;
    const day = quotaDay(now);
    const rows = await this.prisma.$queryRaw<{ count: number }[]>`
      INSERT INTO "YoutubeSearchUsage" ("day", "count", "updatedAt") VALUES (${day}, 1, ${now})
      ON CONFLICT ("day") DO UPDATE SET "count" = "YoutubeSearchUsage"."count" + 1, "updatedAt" = ${now}
      WHERE "YoutubeSearchUsage"."count" < ${this.limit}
      RETURNING "count"`;
    return rows.length > 0;
  }

  async usage(now = new Date()): Promise<SearchUsage> {
    const row = await this.prisma.youtubeSearchUsage.findUnique({ where: { day: quotaDay(now) } });
    const used = row?.count ?? 0;
    return { used, limit: this.limit, remaining: Math.max(0, this.limit - used), resetsAt: nextQuotaReset(now).toISOString() };
  }
}
