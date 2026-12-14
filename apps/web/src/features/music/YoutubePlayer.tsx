import type { MusicVideo } from '@bts/shared';
import { AlertTriangle, ExternalLink, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { loadYoutubeIframeApi, playerErrorMessage, type YTPlayer } from './youtube-iframe-api';

type PlayerStatus = 'loading' | 'ready' | 'playing' | 'paused' | 'error';

interface Props {
  video: MusicVideo;
  /** Chamado na primeira vez que cada vídeo começa a tocar (histórico de "tocadas recentemente"). */
  onPlayed: (video: MusicVideo) => void;
}

/** Player oficial do YouTube (IFrame Player API), com controles próprios de tocar/pausar e erros tratados. */
export function YoutubePlayer({ video, onPlayed }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const current = useRef(video);
  const recorded = useRef<string | null>(null);
  const onPlayedRef = useRef(onPlayed);
  onPlayedRef.current = onPlayed;
  const [status, setStatus] = useState<PlayerStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  // Cria o player uma vez.
  useEffect(() => {
    let cancelled = false;
    const mount = document.createElement('div');
    host.current?.appendChild(mount);
    loadYoutubeIframeApi()
      .then((YT) => {
        if (cancelled) return;
        player.current = new YT.Player(mount, {
          host: 'https://www.youtube-nocookie.com',
          videoId: current.current.videoId,
          width: '100%',
          height: '100%',
          playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1, origin: window.location.origin },
          events: {
            onReady: () => setStatus('ready'),
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.PLAYING) {
                setStatus('playing');
                setError(null);
                if (recorded.current !== current.current.videoId) {
                  recorded.current = current.current.videoId;
                  onPlayedRef.current(current.current);
                }
              } else if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
                setStatus('paused');
              }
            },
            onError: (e) => {
              setStatus('error');
              setError(playerErrorMessage(e.data));
            },
          },
        });
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setStatus('error');
        setError(e.message);
      });
    return () => {
      cancelled = true;
      player.current?.destroy();
      player.current = null;
      mount.remove();
    };
  }, []);

  // Troca de vídeo sem recriar o player.
  useEffect(() => {
    if (current.current.videoId === video.videoId) return;
    current.current = video;
    setError(null);
    if (player.current) {
      setStatus('loading');
      player.current.loadVideoById(video.videoId);
    }
  }, [video]);

  const playing = status === 'playing';
  const watchUrl = `https://www.youtube.com/watch?v=${video.videoId}`;

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line-soft bg-black">
        <div ref={host} className="absolute inset-0 [&>*]:size-full" />
        {status === 'loading' && !error && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <Spinner label="Carregando player" />
          </div>
        )}
        {error && (
          <div role="alert" className="absolute inset-0 grid place-items-center bg-bg/90 p-6 text-center">
            <div>
              <AlertTriangle aria-hidden className="mx-auto size-8 text-warning" />
              <p className="mt-2 font-semibold">{error}</p>
              <a href={watchUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
                Abrir no YouTube <ExternalLink aria-hidden className="size-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center gap-4">
        <Button
          size="lg"
          className="size-12 shrink-0 px-0"
          aria-label={playing ? 'Pausar' : 'Tocar'}
          disabled={!player.current || status === 'error' || status === 'loading'}
          onClick={() => (playing ? player.current?.pauseVideo() : player.current?.playVideo())}
        >
          {playing ? <Pause aria-hidden className="size-5" /> : <Play aria-hidden className="size-5" />}
        </Button>
        <div className="min-w-0">
          <p className="truncate font-semibold" title={video.title}>{video.title}</p>
          <p className="truncate text-sm text-muted">{video.channelTitle}</p>
        </div>
      </div>
    </div>
  );
}
