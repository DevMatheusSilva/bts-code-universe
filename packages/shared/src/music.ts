/** Sala de Música (PRD §10): contratos e utilitários de YouTube compartilhados. */

export const YOUTUBE_VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
export const MUSIC_QUERY_MIN_LENGTH = 2;
export const MUSIC_QUERY_MAX_LENGTH = 100;
export const DEFAULT_YOUTUBE_DAILY_SEARCH_LIMIT = 80;

/** Hosts de miniatura aceitos (o backend recusa URLs de imagem arbitrárias). */
export const YOUTUBE_THUMBNAIL_HOSTS = ['i.ytimg.com', 'i9.ytimg.com', 'img.youtube.com'] as const;

export const MUSIC_ERROR_CODES = {
  notConfigured: 'youtube_not_configured',
  dailyLimit: 'youtube_daily_limit',
  quotaExceeded: 'youtube_quota_exceeded',
  invalidKey: 'youtube_invalid_key',
  apiDisabled: 'youtube_api_disabled',
  unavailable: 'youtube_unavailable',
  videoUnavailable: 'youtube_video_unavailable',
} as const;
export type MusicErrorCode = (typeof MUSIC_ERROR_CODES)[keyof typeof MUSIC_ERROR_CODES];

export interface MusicVideo {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
}

export interface SearchUsage {
  used: number;
  limit: number;
  remaining: number;
  /** Quando o contador zera (meia-noite no fuso do Pacífico, como a cota do YouTube). ISO. */
  resetsAt: string;
}

export interface MusicSearchResult {
  query: string;
  /** Consulta realmente enviada (focada em BTS). */
  effectiveQuery: string;
  results: MusicVideo[];
  /** Veio do cache: não gastou pesquisa. */
  cached: boolean;
  usage: SearchUsage;
}

export interface MusicFavoriteItem extends MusicVideo {
  createdAt: string;
}

export interface MusicHistoryItem extends MusicVideo {
  playedAt: string;
}

export interface YoutubeSettingsView {
  configured: boolean;
  /** De onde vem a chave em uso: configurada na aplicação, no .env do servidor, ou nenhuma. */
  source: 'app' | 'env' | null;
  /** Só os 4 últimos caracteres, para reconhecer qual chave está salva. A chave nunca é devolvida. */
  keyHint: string | null;
  usage: SearchUsage;
}

/**
 * Extrai o ID de um link do YouTube (watch, youtu.be, shorts, embed, live, music) ou de um ID puro.
 * Retorna null se não reconhecer — nunca inventa um ID.
 */
export function parseYoutubeVideoId(input: string): string | null {
  const text = input.trim();
  if (YOUTUBE_VIDEO_ID.test(text)) return text;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m|music)\./, '');
  let candidate: string | null = null;
  if (host === 'youtu.be') {
    candidate = url.pathname.split('/')[1] ?? null;
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (url.pathname === '/watch') candidate = url.searchParams.get('v');
    else {
      const m = /^\/(?:shorts|embed|live|v)\/([^/?#]+)/.exec(url.pathname);
      candidate = m?.[1] ?? null;
    }
  }
  return candidate && YOUTUBE_VIDEO_ID.test(candidate) ? candidate : null;
}

/** URL de busca do YouTube (modo alternativo sem chave: abre em nova aba). */
export function youtubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

/** Foca a busca em BTS (PRD §10.2) sem duplicar o termo. */
export function btsFocusedQuery(query: string): string {
  const q = query.trim().replace(/\s+/g, ' ');
  return /(^|[^a-z])bts([^a-z]|$)|방탄|bangtan/i.test(q) ? q : `BTS ${q}`;
}
