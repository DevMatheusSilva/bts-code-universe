import {
  btsFocusedQuery,
  MUSIC_ERROR_CODES,
  MUSIC_QUERY_MAX_LENGTH,
  MUSIC_QUERY_MIN_LENGTH,
  youtubeSearchUrl,
  type MusicVideo,
  type YoutubeSettingsView,
} from '@bts/shared';
import { Clock, ExternalLink, Heart, Link2, Music2, Play, Search, Settings } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { cn } from '@/components/ui/cn';
import { PageHeader } from '@/components/ui/PageHeader';
import { Spinner } from '@/components/ui/Spinner';
import { ApiError } from '@/services/api-client';
import { useFavorites, useHistory, useMusicSearch, useRecordPlay, useResolveLink, useToggleFavorite, useYoutubeSettings } from '@/services/music';
import { relativeTime, resetTime } from './format';
import { SUGGESTED_SEARCHES } from './suggestions';
import { YoutubePlayer } from './YoutubePlayer';

function FavoriteButton({ video, favorite, size = 'md' }: { video: MusicVideo; favorite: boolean; size?: 'sm' | 'md' }) {
  const toggle = useToggleFavorite();
  return (
    <button
      type="button"
      aria-pressed={favorite}
      aria-label={favorite ? `Remover ${video.title} dos favoritos` : `Favoritar ${video.title}`}
      onClick={() => toggle.mutate({ video, favorite: !favorite })}
      className={cn('grid shrink-0 place-items-center rounded-full transition-colors hover:bg-elevated', size === 'sm' ? 'size-8' : 'size-10', favorite ? 'text-pink-300' : 'text-faint hover:text-text')}
    >
      <Heart aria-hidden className={cn(size === 'sm' ? 'size-4' : 'size-5', favorite && 'fill-current')} />
    </button>
  );
}

function VideoRow({ video, meta, favorite, onPlay, active }: { video: MusicVideo; meta?: string; favorite: boolean; onPlay: () => void; active: boolean }) {
  return (
    <li className={cn('flex items-center gap-3 rounded-xl p-1.5', active && 'bg-primary/15')}>
      <button type="button" onClick={onPlay} className="group flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={`Tocar ${video.title}`}>
        <span className="relative shrink-0">
          <img src={video.thumbnailUrl} alt="" loading="lazy" className="h-10 w-16 rounded-lg bg-gradient-to-br from-primary/40 to-elevated object-cover" />
          <Play aria-hidden className="absolute inset-0 m-auto size-4 text-white opacity-0 drop-shadow group-hover:opacity-100" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold group-hover:text-accent">{video.title}</span>
          <span className="block truncate text-xs text-faint">{meta ?? video.channelTitle}</span>
        </span>
      </button>
      <FavoriteButton video={video} favorite={favorite} size="sm" />
    </li>
  );
}

function SearchNotice({ settings }: { settings: YoutubeSettingsView }) {
  if (!settings.configured) {
    return (
      <p className="mt-3 text-sm text-muted">
        Sem chave do YouTube configurada: a busca abre o YouTube numa nova aba.{' '}
        <Link to="/perfil#integracoes" className="text-accent hover:underline">Configurar chave</Link> para buscar aqui.
      </p>
    );
  }
  const { used, limit, remaining, resetsAt } = settings.usage;
  return (
    <p className={cn('mt-3 text-xs', remaining === 0 ? 'text-warning' : 'text-faint')}>
      {used} de {limit} pesquisas usadas hoje
      {remaining === 0 ? ` — limite atingido, volta às ${resetTime(resetsAt)}` : ` · zera às ${resetTime(resetsAt)}`}. Repetir uma pesquisa não conta.
    </p>
  );
}

export function MusicPage() {
  const settings = useYoutubeSettings();
  const favorites = useFavorites();
  const history = useHistory();
  const recordPlay = useRecordPlay();
  const resolve = useResolveLink();

  const [input, setInput] = useState('');
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [link, setLink] = useState('');
  const [selected, setSelected] = useState<MusicVideo | null>(null);
  const search = useMusicSearch(submitted);

  const configured = settings.data?.configured ?? false;
  const limitReached = configured && settings.data!.usage.remaining === 0;
  const favIds = new Set((favorites.data ?? []).map((f) => f.videoId));
  const featured = selected ?? null;
  const lastPlayed = history.data?.[0];

  const runSearch = (raw: string) => {
    const q = raw.trim().replace(/\s+/g, ' ');
    if (q.length < MUSIC_QUERY_MIN_LENGTH) return;
    setInput(q);
    if (!configured) {
      window.open(youtubeSearchUrl(btsFocusedQuery(q)), '_blank', 'noopener,noreferrer');
      return;
    }
    setSubmitted(q);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch(input);
  };

  const onLink = (e: FormEvent) => {
    e.preventDefault();
    if (!link.trim()) return;
    resolve.mutate(link, {
      onSuccess: (video) => {
        setSelected(video);
        setLink('');
      },
    });
  };

  const searchError = search.error instanceof ApiError ? search.error : null;
  const dailyLimit = searchError?.code === MUSIC_ERROR_CODES.dailyLimit;

  return (
    <>
      <PageHeader eyebrow="Sala de Música" title="Trilha sonora para codar" description="Busque e ouça BTS sem sair da plataforma. Os vídeos tocam no player oficial do YouTube." />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0 space-y-6">
          {/* Destaque / tocando agora */}
          <section aria-labelledby="tocando" className="card overflow-hidden bg-[radial-gradient(120%_90%_at_0%_0%,rgb(139_92_246/0.35),transparent_60%),radial-gradient(90%_80%_at_100%_100%,rgb(245_184_214/0.15),transparent_60%)] p-5 sm:p-6">
            <h2 id="tocando" className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
              <Music2 aria-hidden className="size-4" /> {featured ? 'Tocando agora' : 'Em destaque'}
            </h2>
            {featured ? (
              <YoutubePlayer video={featured} onPlayed={(v) => recordPlay.mutate(v)} />
            ) : lastPlayed ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <img src={lastPlayed.thumbnailUrl} alt="" className="aspect-video w-full rounded-2xl bg-gradient-to-br from-primary/40 to-elevated object-cover shadow-glow sm:w-56" />
                <div className="min-w-0">
                  <p className="text-sm text-muted">Continue de onde parou</p>
                  <p className="mt-1 text-lg font-semibold">{lastPlayed.title}</p>
                  <p className="text-sm text-faint">{lastPlayed.channelTitle}</p>
                  <Button className="mt-4" onClick={() => setSelected(lastPlayed)}>
                    <Play aria-hidden className="size-4" /> Tocar de novo
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center">
                <p className="text-lg font-semibold">Qual vai ser a trilha de hoje?</p>
                <p className="mt-1 text-sm text-muted">Busque uma música, escolha uma playlist sugerida ou cole um link do YouTube.</p>
              </div>
            )}
          </section>

          {/* Busca */}
          <section aria-labelledby="buscar" className="card p-5 sm:p-6">
            <h2 id="buscar" className="sr-only">Buscar músicas</h2>
            <form role="search" onSubmit={onSubmit} className="flex gap-2">
              <label htmlFor="busca-musica" className="sr-only">Buscar músicas do BTS</label>
              <div className="relative flex-1">
                <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
                <input
                  id="busca-musica"
                  type="search"
                  value={input}
                  maxLength={MUSIC_QUERY_MAX_LENGTH}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Spring Day, Dynamite, ao vivo…"
                  className="h-11 w-full rounded-full border border-line bg-bg/60 pl-10 pr-4 text-sm placeholder:text-faint focus:border-secondary focus:outline-none"
                />
              </div>
              <Button type="submit" className="h-11" disabled={input.trim().length < MUSIC_QUERY_MIN_LENGTH || search.isFetching || limitReached || settings.isPending}>
                {configured ? 'Buscar' : <>Buscar no YouTube <ExternalLink aria-hidden className="size-3.5" /></>}
              </Button>
            </form>
            {settings.data && <SearchNotice settings={settings.data} />}

            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Playlists sugeridas</p>
              <ul className="flex flex-wrap gap-2">
                {SUGGESTED_SEARCHES.map((s) => (
                  <li key={s.label}>
                    <button
                      type="button"
                      disabled={limitReached || settings.isPending}
                      onClick={() => runSearch(s.query)}
                      className="rounded-full border border-line-soft bg-elevated/60 px-3 py-1.5 text-sm hover:border-secondary/60 disabled:opacity-50"
                    >
                      {s.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resultados */}
            <div aria-live="polite" className="mt-6">
              {search.isFetching && <Spinner label="Buscando no YouTube…" />}
              {searchError && (
                <div role="alert" className="rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm">
                  <p>{searchError.message}</p>
                  {(dailyLimit || searchError.code === MUSIC_ERROR_CODES.quotaExceeded || searchError.code === MUSIC_ERROR_CODES.unavailable) && submitted && (
                    <a href={youtubeSearchUrl(btsFocusedQuery(submitted))} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-accent hover:underline">
                      Buscar “{submitted}” no YouTube <ExternalLink aria-hidden className="size-3.5" />
                    </a>
                  )}
                  {(searchError.code === MUSIC_ERROR_CODES.invalidKey || searchError.code === MUSIC_ERROR_CODES.apiDisabled || searchError.code === MUSIC_ERROR_CODES.notConfigured) && (
                    <Link to="/perfil#integracoes" className="mt-2 inline-flex items-center gap-1.5 text-accent hover:underline">
                      <Settings aria-hidden className="size-3.5" /> Revisar a chave do YouTube
                    </Link>
                  )}
                </div>
              )}
              {search.data && !search.isFetching && (
                <section aria-label="Resultados da busca">
                  <p className="mb-3 text-sm text-muted">
                    Resultados para <span className="font-semibold text-text">“{search.data.effectiveQuery}”</span>
                    {search.data.cached && <span className="text-faint"> · do cache, não gastou pesquisa</span>}
                  </p>
                  {search.data.results.length === 0 ? (
                    <p className="text-sm text-muted">Nenhum vídeo encontrado. Tente outras palavras.</p>
                  ) : (
                    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {search.data.results.map((v) => (
                        <li key={v.videoId} className={cn('group overflow-hidden rounded-2xl border bg-elevated/40', selected?.videoId === v.videoId ? 'border-primary' : 'border-line-soft')}>
                          <button type="button" onClick={() => setSelected(v)} className="relative block w-full" aria-label={`Tocar ${v.title}`}>
                            <img src={v.thumbnailUrl} alt="" loading="lazy" className="aspect-video w-full bg-gradient-to-br from-primary/40 via-elevated to-surface object-cover transition-transform group-hover:scale-[1.03]" />
                            <span className="absolute inset-0 grid place-items-center bg-bg/40 opacity-0 transition-opacity group-hover:opacity-100">
                              <Play aria-hidden className="size-10 rounded-full bg-primary p-2.5 text-white" />
                            </span>
                          </button>
                          <div className="flex items-start gap-2 p-3">
                            <div className="min-w-0 flex-1">
                              <p className="line-clamp-2 text-sm font-semibold" title={v.title}>{v.title}</p>
                              <p className="mt-0.5 truncate text-xs text-faint">{v.channelTitle}</p>
                            </div>
                            <FavoriteButton video={v} favorite={favIds.has(v.videoId)} size="sm" />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section aria-labelledby="link-youtube" className="card p-5">
            <h2 id="link-youtube" className="flex items-center gap-2 font-semibold"><Link2 aria-hidden className="size-4 text-secondary" /> Tocar um link</h2>
            <p className="mt-1 text-xs text-faint">Funciona mesmo sem chave e não gasta pesquisas.</p>
            <form onSubmit={onLink} className="mt-3 flex gap-2">
              <label htmlFor="link-video" className="sr-only">Link do YouTube</label>
              <input
                id="link-video"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://youtu.be/…"
                className="h-10 min-w-0 flex-1 rounded-full border border-line bg-bg/60 px-4 text-sm placeholder:text-faint focus:border-secondary focus:outline-none"
              />
              <Button type="submit" variant="secondary" disabled={!link.trim() || resolve.isPending}>Tocar</Button>
            </form>
            {resolve.error && <p role="alert" className="mt-2 text-sm text-error">{resolve.error.message}</p>}
          </section>

          <section aria-labelledby="favoritas" className="card p-5">
            <h2 id="favoritas" className="flex items-center gap-2 font-semibold"><Heart aria-hidden className="size-4 text-pink-300" /> Favoritas</h2>
            {favorites.isPending ? (
              <Spinner className="mt-3" />
            ) : favorites.isError ? (
              <p className="mt-2 text-sm text-faint">Não foi possível carregar.</p>
            ) : favorites.data.length === 0 ? (
              <p className="mt-2 text-sm text-muted">Toque no coração de uma música para guardá-la aqui.</p>
            ) : (
              <ul className="mt-3 space-y-1" aria-label="Músicas favoritas">
                {favorites.data.map((f) => (
                  <VideoRow key={f.videoId} video={f} favorite onPlay={() => setSelected(f)} active={selected?.videoId === f.videoId} />
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="recentes" className="card p-5">
            <h2 id="recentes" className="flex items-center gap-2 font-semibold"><Clock aria-hidden className="size-4 text-secondary" /> Tocadas recentemente</h2>
            {history.isPending ? (
              <Spinner className="mt-3" />
            ) : history.isError ? (
              <p className="mt-2 text-sm text-faint">Não foi possível carregar.</p>
            ) : history.data.length === 0 ? (
              <p className="mt-2 text-sm text-muted">As músicas que você ouvir aparecem aqui.</p>
            ) : (
              <ul className="mt-3 space-y-1" aria-label="Tocadas recentemente">
                {history.data.map((h) => (
                  <VideoRow key={h.videoId} video={h} meta={`${h.channelTitle} · ${relativeTime(h.playedAt)}`} favorite={favIds.has(h.videoId)} onPlay={() => setSelected(h)} active={selected?.videoId === h.videoId} />
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
