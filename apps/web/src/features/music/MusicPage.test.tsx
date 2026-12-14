import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchResult, youtubeOn } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import { API, server } from '@/test/server';

// Duplo da IFrame API (só nos testes): registra as chamadas e deixa o teste disparar eventos do player.
const yt = vi.hoisted(() => ({ events: null as null | Record<string, (e: { data: number }) => void>, loaded: [] as string[], paused: 0 }));
vi.mock('./youtube-iframe-api', async (orig) => {
  const real = await orig<typeof import('./youtube-iframe-api')>();
  return {
    ...real,
    loadYoutubeIframeApi: () =>
      Promise.resolve({
        PlayerState: { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 },
        Player: class {
          constructor(_el: HTMLElement, opts: { videoId: string; events: Record<string, (e: { data: number }) => void> }) {
            yt.loaded.push(opts.videoId);
            yt.events = opts.events;
            queueMicrotask(() => opts.events.onReady?.({ data: 0 }));
          }
          loadVideoById(id: string) { yt.loaded.push(id); }
          playVideo() { yt.events?.onStateChange?.({ data: 1 }); }
          pauseVideo() { yt.paused++; yt.events?.onStateChange?.({ data: 2 }); }
          destroy() {}
        },
      }),
  };
});

beforeEach(() => {
  yt.events = null;
  yt.loaded = [];
  yt.paused = 0;
});
afterEach(() => vi.restoreAllMocks());

describe('Sala de Música sem chave', () => {
  it('a busca abre o YouTube em nova aba e aponta para a configuração', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    renderApp('/musica');
    expect(await screen.findByRole('link', { name: 'Configurar chave' })).toHaveAttribute('href', '/perfil#integracoes');
    await userEvent.type(screen.getByRole('searchbox'), 'spring day');
    await userEvent.click(screen.getByRole('button', { name: /buscar no youtube/i }));
    expect(open).toHaveBeenCalledWith('https://www.youtube.com/results?search_query=BTS%20spring%20day', '_blank', 'noopener,noreferrer');
  });

  it('link colado toca no player e entra no histórico ao começar a tocar', async () => {
    const played: unknown[] = [];
    server.use(
      http.post(`${API}/music/resolve`, () => HttpResponse.json({ videoId: 'ccccccccccc', title: 'Butter', channelTitle: 'HYBE LABELS', thumbnailUrl: 'https://i.ytimg.com/vi/ccccccccccc/mqdefault.jpg' })),
      http.post(`${API}/music/history`, async ({ request }) => {
        played.push(await request.json());
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderApp('/musica');
    await userEvent.type(await screen.findByLabelText('Link do YouTube'), 'https://youtu.be/ccccccccccc');
    await userEvent.click(screen.getByRole('button', { name: 'Tocar' }));
    const now = await screen.findByRole('region', { name: /tocando agora/i });
    expect(within(now).getByText('Butter')).toBeInTheDocument();
    expect(yt.loaded).toEqual(['ccccccccccc']);

    const play = await within(now).findByRole('button', { name: 'Tocar' });
    await waitFor(() => expect(play).toBeEnabled());
    await userEvent.click(play);
    await waitFor(() => expect(played).toHaveLength(1));
    await userEvent.click(within(now).getByRole('button', { name: 'Pausar' }));
    expect(yt.paused).toBe(1);
    // Tocar de novo o mesmo vídeo não duplica o histórico.
    await userEvent.click(within(now).getByRole('button', { name: 'Tocar' }));
    expect(played).toHaveLength(1);
  });

  it('erro do player vira mensagem com link para o YouTube', async () => {
    server.use(http.post(`${API}/music/resolve`, () => HttpResponse.json({ videoId: 'ddddddddddd', title: 'Privado', channelTitle: 'x', thumbnailUrl: 'https://i.ytimg.com/vi/ddddddddddd/mqdefault.jpg' })));
    renderApp('/musica');
    await userEvent.type(await screen.findByLabelText('Link do YouTube'), 'ddddddddddd');
    await userEvent.click(screen.getByRole('button', { name: 'Tocar' }));
    await waitFor(() => expect(yt.events).not.toBeNull());
    yt.events!.onError!({ data: 150 });
    expect(await screen.findByText(/não permite que ele toque fora do YouTube/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /abrir no youtube/i })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=ddddddddddd');
  });

  it('link inválido mostra o erro da API', async () => {
    server.use(http.post(`${API}/music/resolve`, () => HttpResponse.json({ statusCode: 422, message: 'Esse vídeo não existe, é privado ou não pode ser tocado fora do YouTube.', code: 'youtube_video_unavailable' }, { status: 422 })));
    renderApp('/musica');
    await userEvent.type(await screen.findByLabelText('Link do YouTube'), 'https://youtu.be/xxxxxxxxxxx');
    await userEvent.click(screen.getByRole('button', { name: 'Tocar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/não existe, é privado/);
  });
});

describe('Sala de Música com chave', () => {
  beforeEach(() => server.use(http.get(`${API}/settings/youtube`, () => HttpResponse.json(youtubeOn))));

  it('busca só ao enviar, mostra resultados reais e o uso do dia', async () => {
    const queries: string[] = [];
    server.use(
      http.get(`${API}/music/search`, ({ request }) => {
        queries.push(new URL(request.url).searchParams.get('q')!);
        return HttpResponse.json(searchResult);
      }),
    );
    renderApp('/musica');
    expect(await screen.findByText(/2 de 80 pesquisas usadas hoje/)).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox'), 'spring day');
    expect(queries).toEqual([]); // digitar não busca
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    const results = await screen.findByRole('region', { name: 'Resultados da busca' });
    expect(within(results).getAllByRole('listitem')).toHaveLength(2);
    expect(queries).toEqual(['spring day']);
    expect(await screen.findByText(/3 de 80 pesquisas usadas hoje/)).toBeInTheDocument();

    // Mesma busca de novo: vem do cache do navegador, nenhuma requisição.
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(queries).toHaveLength(1);
  });

  it('favoritar envia o vídeo e aparece em Favoritas', async () => {
    let favs: Record<string, unknown>[] = [];
    server.use(
      http.get(`${API}/music/search`, () => HttpResponse.json(searchResult)),
      http.get(`${API}/music/favorites`, () => HttpResponse.json(favs)),
      http.post(`${API}/music/favorites`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        favs = [{ ...body, createdAt: '2026-12-14T10:00:00Z' }];
        return HttpResponse.json(favs[0], { status: 201 });
      }),
    );
    renderApp('/musica');
    await userEvent.click(await screen.findByRole('button', { name: 'MVs oficiais' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Favoritar Spring Day MV' }));
    const list = await screen.findByRole('list', { name: 'Músicas favoritas' });
    expect(within(list).getByText('Spring Day MV')).toBeInTheDocument();
    // No card do resultado e na lista de favoritas.
    expect(screen.getAllByRole('button', { name: 'Remover Spring Day MV dos favoritos', pressed: true })).toHaveLength(2);
  });

  it('limite diário: mensagem do servidor e busca alternativa no YouTube', async () => {
    server.use(
      http.get(`${API}/music/search`, () =>
        HttpResponse.json({ statusCode: 429, message: 'Limite de 80 pesquisas por dia atingido, para não gastar a cota do YouTube.', code: 'youtube_daily_limit' }, { status: 429 }),
      ),
    );
    renderApp('/musica');
    await userEvent.type(await screen.findByRole('searchbox'), 'butter');
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/Limite de 80 pesquisas/);
    expect(within(alert).getByRole('link', { name: /buscar “butter” no youtube/i })).toHaveAttribute('href', 'https://www.youtube.com/results?search_query=BTS%20butter');
  });

  it('com o limite já atingido, a busca fica desabilitada', async () => {
    server.use(http.get(`${API}/settings/youtube`, () => HttpResponse.json({ ...youtubeOn, usage: { ...youtubeOn.usage, used: 80, remaining: 0 } })));
    renderApp('/musica');
    expect(await screen.findByText(/limite atingido, volta às/)).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox'), 'butter');
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'MVs oficiais' })).toBeDisabled();
  });
});
