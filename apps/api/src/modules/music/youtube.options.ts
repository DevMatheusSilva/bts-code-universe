export interface YoutubeOptions {
  /** Base da YouTube Data API v3. */
  apiBaseUrl: string;
  /** Endpoint oEmbed do YouTube (sem chave, sem cota): resolve título/canal de links colados. */
  oembedUrl: string;
  requestTimeoutMs: number;
  /** Por quanto tempo reaproveitar o resultado de uma mesma pesquisa (não gasta cota). */
  cacheTtlMs: number;
  cacheMaxEntries: number;
}

export const YOUTUBE_OPTIONS = Symbol('YOUTUBE_OPTIONS');

export const DEFAULT_YOUTUBE_OPTIONS: YoutubeOptions = {
  apiBaseUrl: 'https://www.googleapis.com/youtube/v3',
  oembedUrl: 'https://www.youtube.com/oembed',
  requestTimeoutMs: 8_000,
  cacheTtlMs: 12 * 60 * 60 * 1000,
  cacheMaxEntries: 300,
};
