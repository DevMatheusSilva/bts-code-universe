import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { YOUTUBE_THUMBNAIL_HOSTS, YOUTUBE_VIDEO_ID, type MusicVideo } from '@bts/shared';
import { musicErrors } from './youtube.errors';
import { DEFAULT_YOUTUBE_OPTIONS, YOUTUBE_OPTIONS, type YoutubeOptions } from './youtube.options';

interface YoutubeErrorBody {
  error?: { code?: number; message?: string; status?: string; errors?: { reason?: string }[]; details?: { reason?: string }[] };
}

interface SearchResponse {
  items?: {
    id?: { kind?: string; videoId?: string };
    snippet?: { title?: string; channelTitle?: string; thumbnails?: Record<string, { url?: string } | undefined> };
  }[];
}

/**
 * Cliente HTTP da YouTube Data API v3 e do oEmbed. A chave só existe aqui (backend) e nunca aparece em logs.
 * Não inventa resultados: só devolve o que o YouTube respondeu.
 */
@Injectable()
export class YoutubeClient {
  private readonly logger = new Logger(YoutubeClient.name);
  readonly options: YoutubeOptions;

  constructor(@Optional() @Inject(YOUTUBE_OPTIONS) options?: Partial<YoutubeOptions> | null) {
    this.options = { ...DEFAULT_YOUTUBE_OPTIONS, ...options };
  }

  /** search.list (100 unidades de cota). */
  async search(apiKey: string, query: string): Promise<MusicVideo[]> {
    const params = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      q: query,
      maxResults: '10',
      videoEmbeddable: 'true',
      key: apiKey,
    });
    const body = await this.request<SearchResponse>(`${this.options.apiBaseUrl}/search?${params}`, 'search');
    return (body.items ?? []).flatMap((item) => {
      const videoId = item.id?.videoId;
      if (!videoId || !YOUTUBE_VIDEO_ID.test(videoId)) return [];
      const thumbs = item.snippet?.thumbnails ?? {};
      return [
        {
          videoId,
          title: decodeEntities(item.snippet?.title ?? ''),
          channelTitle: decodeEntities(item.snippet?.channelTitle ?? ''),
          thumbnailUrl: safeThumbnail(thumbs['medium']?.url ?? thumbs['high']?.url ?? thumbs['default']?.url, videoId),
        },
      ];
    });
  }

  /** Verifica uma chave com i18nLanguages.list (1 unidade; não conta no limite de pesquisas). */
  async verifyKey(apiKey: string): Promise<void> {
    const params = new URLSearchParams({ part: 'snippet', hl: 'pt_BR', key: apiKey });
    await this.request(`${this.options.apiBaseUrl}/i18nLanguages?${params}`, 'verificação da chave');
  }

  /** oEmbed: título e canal de um vídeo, sem chave e sem cota. Recusa vídeos que não podem ser incorporados. */
  async oembed(videoId: string): Promise<MusicVideo> {
    const params = new URLSearchParams({ url: `https://www.youtube.com/watch?v=${videoId}`, format: 'json' });
    let res: Response;
    try {
      res = await fetch(`${this.options.oembedUrl}?${params}`, { signal: AbortSignal.timeout(this.options.requestTimeoutMs) });
    } catch (e) {
      this.logger.warn(`oEmbed indisponível: ${(e as Error).name}`);
      throw musicErrors.unavailable();
    }
    // 401: incorporação desativada; 400/403/404: inexistente ou privado.
    if ([400, 401, 403, 404].includes(res.status)) throw musicErrors.videoUnavailable();
    if (!res.ok) throw musicErrors.unavailable();
    const body = (await res.json().catch(() => ({}))) as { title?: string; author_name?: string; thumbnail_url?: string };
    if (!body.title) throw musicErrors.videoUnavailable();
    return { videoId, title: body.title, channelTitle: body.author_name ?? '', thumbnailUrl: safeThumbnail(body.thumbnail_url, videoId) };
  }

  private async request<T>(url: string, what: string): Promise<T> {
    let res: Response;
    try {
      res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(this.options.requestTimeoutMs) });
    } catch (e) {
      // Nunca logar a URL: ela contém a chave.
      this.logger.warn(`YouTube indisponível (${what}): ${(e as Error).name}`);
      throw musicErrors.unavailable();
    }
    const body = (await res.json().catch(() => ({}))) as T & YoutubeErrorBody;
    if (res.ok) return body;
    throw mapYoutubeError(res.status, body, (m) => this.logger.warn(`YouTube recusou (${what}): ${m}`));
  }
}

/** Traduz o erro do Google num erro amigável com código. Exportado para testes. */
export function mapYoutubeError(status: number, body: YoutubeErrorBody, log: (m: string) => void = () => {}) {
  const err = body.error ?? {};
  const reasons = [...(err.errors ?? []).map((e) => e.reason), ...(err.details ?? []).map((d) => d.reason), err.status].filter(Boolean) as string[];
  log(`${status} ${reasons.join(',') || 'sem motivo'}`);
  const has = (...r: string[]) => reasons.some((x) => r.includes(x));
  if (has('quotaExceeded', 'dailyLimitExceeded', 'rateLimitExceeded', 'RATE_LIMIT_EXCEEDED')) return musicErrors.quotaExceeded();
  if (has('accessNotConfigured', 'SERVICE_DISABLED')) return musicErrors.apiDisabled();
  if (has('keyInvalid', 'API_KEY_INVALID') || /api key not valid/i.test(err.message ?? '')) return musicErrors.invalidKey();
  if (has('ipRefererBlocked', 'API_KEY_SERVICE_BLOCKED', 'API_KEY_HTTP_REFERRER_BLOCKED', 'API_KEY_IP_ADDRESS_BLOCKED', 'forbidden', 'PERMISSION_DENIED')) {
    return musicErrors.invalidKey('As restrições da chave bloqueiam este servidor (ex.: restrição de site/IP).');
  }
  if (status === 400 && has('badRequest', 'INVALID_ARGUMENT') && /key/i.test(err.message ?? '')) return musicErrors.invalidKey();
  return musicErrors.unavailable();
}

/** Só aceita miniaturas dos hosts do YouTube; senão usa a URL padrão derivada do ID real. */
export function safeThumbnail(url: string | undefined, videoId: string): string {
  try {
    if (url) {
      const u = new URL(url);
      if (u.protocol === 'https:' && (YOUTUBE_THUMBNAIL_HOSTS as readonly string[]).includes(u.hostname)) return u.toString();
    }
  } catch {
    /* cai no padrão */
  }
  return `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" };

/** A Data API devolve títulos com entidades HTML (&#39;, &amp;…). */
export function decodeEntities(text: string): string {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
    if (ENTITIES[e.toLowerCase()]) return ENTITIES[e.toLowerCase()]!;
    if (e.startsWith('#')) {
      const code = e[1]?.toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : m;
    }
    return m;
  });
}
