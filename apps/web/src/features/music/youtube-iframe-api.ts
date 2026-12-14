/**
 * Carrega a YouTube IFrame Player API oficial (PRD §10.4) uma única vez. Nada é baixado nem
 * redistribuído: o vídeo toca no player do próprio YouTube, com as restrições dele.
 */

export interface YTPlayer {
  loadVideoById(id: string): void;
  cueVideoById(id: string): void;
  playVideo(): void;
  pauseVideo(): void;
  getPlayerState(): number;
  destroy(): void;
}

export interface YTPlayerEvent {
  target: YTPlayer;
  data: number;
}

export interface YTNamespace {
  Player: new (
    el: HTMLElement,
    opts: {
      host?: string;
      videoId?: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: YTPlayerEvent) => void;
        onStateChange?: (e: YTPlayerEvent) => void;
        onError?: (e: YTPlayerEvent) => void;
      };
    },
  ) => YTPlayer;
  PlayerState: { UNSTARTED: -1; ENDED: 0; PLAYING: 1; PAUSED: 2; BUFFERING: 3; CUED: 5 };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export const IFRAME_API_SRC = 'https://www.youtube.com/iframe_api';
let loading: Promise<YTNamespace> | null = null;

export function loadYoutubeIframeApi(timeoutMs = 15_000): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (loading) return loading;
  loading = new Promise<YTNamespace>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      loading = null;
      reject(new Error('O player do YouTube demorou demais para carregar.'));
    }, timeoutMs);
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      window.clearTimeout(timer);
      if (window.YT) resolve(window.YT);
    };
    const script = document.createElement('script');
    script.src = IFRAME_API_SRC;
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timer);
      loading = null;
      script.remove();
      reject(new Error('Não foi possível carregar o player do YouTube. Verifique sua conexão ou bloqueadores de conteúdo.'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Mensagens para os códigos de erro do player (documentação da IFrame API). */
export function playerErrorMessage(code: number): string {
  switch (code) {
    case 2:
      return 'Link de vídeo inválido.';
    case 5:
      return 'Este vídeo não pode ser reproduzido no player do navegador.';
    case 100:
      return 'Este vídeo foi removido ou é privado.';
    case 101:
    case 150:
    case 153:
      return 'O dono deste vídeo não permite que ele toque fora do YouTube.';
    default:
      return 'Não foi possível tocar este vídeo.';
  }
}
