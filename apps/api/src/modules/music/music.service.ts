import { Injectable, Logger } from '@nestjs/common';
import {
  btsFocusedQuery,
  parseYoutubeVideoId,
  type MusicFavoriteItem,
  type MusicHistoryItem,
  type MusicSearchResult,
  type MusicVideo,
  type YoutubeSettingsView,
} from '@bts/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { SearchUsageService, nextQuotaReset } from './search-usage.service';
import { YoutubeClient, safeThumbnail } from './youtube.client';
import { musicErrors } from './youtube.errors';
import { YoutubeKeyService, keyHint } from './youtube-key.service';

const HISTORY_KEEP = 200;
const HISTORY_SHOWN = 12;

interface CacheEntry {
  at: number;
  results: MusicVideo[];
}

@Injectable()
export class MusicService {
  private readonly logger = new Logger(MusicService.name);
  /** Cache em memória por consulta efetiva: repetir uma pesquisa não gasta cota. */
  private readonly cache = new Map<string, CacheEntry>();
  /** Pesquisas idênticas simultâneas (ex.: clique duplo) compartilham a mesma chamada. */
  private readonly inflight = new Map<string, Promise<MusicVideo[]>>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly youtube: YoutubeClient,
    private readonly keys: YoutubeKeyService,
    private readonly usage: SearchUsageService,
  ) {}

  async search(query: string): Promise<MusicSearchResult> {
    const effectiveQuery = btsFocusedQuery(query);
    const cacheKey = effectiveQuery.toLowerCase();

    const hit = this.cache.get(cacheKey);
    if (hit && Date.now() - hit.at < this.youtube.options.cacheTtlMs) {
      return { query, effectiveQuery, results: hit.results, cached: true, usage: await this.usage.usage() };
    }

    let pending = this.inflight.get(cacheKey);
    if (!pending) {
      pending = this.fetchFromYoutube(effectiveQuery).finally(() => this.inflight.delete(cacheKey));
      this.inflight.set(cacheKey, pending);
    }
    const results = await pending;
    return { query, effectiveQuery, results, cached: false, usage: await this.usage.usage() };
  }

  private async fetchFromYoutube(effectiveQuery: string): Promise<MusicVideo[]> {
    const key = await this.keys.resolve();
    if (!key) throw musicErrors.notConfigured();
    // Reserva a vaga ANTES de chamar o YouTube (o Google cobra a cota mesmo de pesquisas que falham).
    if (!(await this.usage.tryReserve())) throw musicErrors.dailyLimit(this.usage.limit, nextQuotaReset(new Date()));
    const results = await this.youtube.search(key.key, effectiveQuery);
    this.remember(effectiveQuery.toLowerCase(), results);
    return results;
  }

  private remember(cacheKey: string, results: MusicVideo[]): void {
    this.cache.delete(cacheKey);
    this.cache.set(cacheKey, { at: Date.now(), results });
    while (this.cache.size > this.youtube.options.cacheMaxEntries) this.cache.delete(this.cache.keys().next().value!);
  }

  /** Resolve um link colado via oEmbed (sem chave e sem cota). */
  async resolveLink(url: string): Promise<MusicVideo> {
    const videoId = parseYoutubeVideoId(url);
    if (!videoId) throw musicErrors.videoUnavailable();
    return this.youtube.oembed(videoId);
  }

  // ── Favoritos ──────────────────────────────────────────────────────────────

  async favorites(userId: string): Promise<MusicFavoriteItem[]> {
    const rows = await this.prisma.musicFavorite.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
    return rows.map((r) => ({ ...video(r), createdAt: r.createdAt.toISOString() }));
  }

  async addFavorite(userId: string, v: MusicVideo): Promise<MusicFavoriteItem> {
    const data = { title: v.title, channelTitle: v.channelTitle, thumbnailUrl: safeThumbnail(v.thumbnailUrl, v.videoId) };
    const row = await this.prisma.musicFavorite.upsert({
      where: { userId_youtubeVideoId: { userId, youtubeVideoId: v.videoId } },
      update: data,
      create: { userId, youtubeVideoId: v.videoId, ...data },
    });
    return { ...video(row), createdAt: row.createdAt.toISOString() };
  }

  async removeFavorite(userId: string, videoId: string): Promise<void> {
    await this.prisma.musicFavorite.deleteMany({ where: { userId, youtubeVideoId: videoId } });
  }

  // ── Histórico ──────────────────────────────────────────────────────────────

  async history(userId: string): Promise<MusicHistoryItem[]> {
    const rows = await this.prisma.musicHistory.findMany({ where: { userId }, orderBy: { playedAt: 'desc' }, take: 100 });
    const seen = new Set<string>();
    const out: MusicHistoryItem[] = [];
    for (const r of rows) {
      if (seen.has(r.youtubeVideoId)) continue;
      seen.add(r.youtubeVideoId);
      out.push({ ...video(r), playedAt: r.playedAt.toISOString() });
      if (out.length === HISTORY_SHOWN) break;
    }
    return out;
  }

  async recordPlay(userId: string, v: MusicVideo): Promise<void> {
    await this.prisma.musicHistory.create({
      data: { userId, youtubeVideoId: v.videoId, title: v.title, channelTitle: v.channelTitle, thumbnailUrl: safeThumbnail(v.thumbnailUrl, v.videoId) },
    });
    const old = await this.prisma.musicHistory.findMany({ where: { userId }, orderBy: { playedAt: 'desc' }, skip: HISTORY_KEEP, select: { id: true } });
    if (old.length) await this.prisma.musicHistory.deleteMany({ where: { id: { in: old.map((o) => o.id) } } });
  }

  // ── Configuração da chave ──────────────────────────────────────────────────

  async settings(): Promise<YoutubeSettingsView> {
    const key = await this.keys.resolve();
    return { configured: Boolean(key), source: key?.source ?? null, keyHint: key ? keyHint(key.key) : null, usage: await this.usage.usage() };
  }

  /** Valida o formato, confirma com o Google (1 unidade) e só então salva. */
  async setKey(raw: string): Promise<YoutubeSettingsView> {
    const key = this.keys.normalize(raw);
    await this.youtube.verifyKey(key);
    await this.keys.save(key);
    this.cache.clear();
    this.logger.log('Chave do YouTube atualizada pela interface.');
    return this.settings();
  }

  async clearKey(): Promise<YoutubeSettingsView> {
    await this.keys.clear();
    this.cache.clear();
    return this.settings();
  }
}

function video(r: { youtubeVideoId: string; title: string; channelTitle: string; thumbnailUrl: string }): MusicVideo {
  return { videoId: r.youtubeVideoId, title: r.title, channelTitle: r.channelTitle, thumbnailUrl: safeThumbnail(r.thumbnailUrl || undefined, r.youtubeVideoId) };
}
