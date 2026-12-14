/**
 * ⚠️ DUPLO DE TESTE DA YOUTUBE DATA API v3 + oEMBED — SOMENTE PARA TESTES AUTOMATIZADOS.
 *
 * Implementa o subconjunto usado pelo YoutubeClient (search, i18nLanguages, oembed) com o mesmo formato
 * de resposta e de erro do Google. Os IDs devolvidos são de teste e nunca chegam ao produto real.
 */
import { createServer, type Server } from 'node:http';

export const FAKE_VALID_KEY = 'AIzaSyTESTE_valid_key_0000000000000000';
export type FakeYoutubeMode = 'normal' | 'quota_exceeded' | 'api_disabled' | 'down';

export interface FakeYoutube {
  apiBaseUrl: string;
  oembedUrl: string;
  mode: FakeYoutubeMode;
  /** Pesquisas recebidas (q), para conferir cache e limite. */
  searches: string[];
  close(): Promise<void>;
}

const googleError = (code: number, reason: string, message: string, status?: string) => ({
  error: { code, message, errors: [{ message, domain: 'global', reason }], ...(status ? { status } : {}) },
});

function fakeId(seed: string, i: number): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let h = 2166136261 ^ i;
  let out = '';
  for (let n = 0; n < 11; n++) {
    for (const c of `${seed}:${n}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    out += alphabet[(h >>> 0) % 64];
  }
  return out;
}

export async function startFakeYoutube(port = 0): Promise<FakeYoutube> {
  const state: Omit<FakeYoutube, 'apiBaseUrl' | 'oembedUrl' | 'close'> = { mode: 'normal', searches: [] };

  const server: Server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const send = (status: number, body: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    if (state.mode === 'down') {
      res.destroy();
      return;
    }

    if (url.pathname === '/oembed') {
      const target = new URL(url.searchParams.get('url') ?? '');
      const id = target.searchParams.get('v') ?? '';
      if (id.startsWith('PRIVATE')) return send(404, 'Not Found');
      if (id.startsWith('NOEMBED')) return send(401, 'Unauthorized');
      return send(200, { title: `Vídeo de teste ${id}`, author_name: 'Canal de Teste', thumbnail_url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` });
    }

    const key = url.searchParams.get('key');
    if (key !== FAKE_VALID_KEY) {
      return send(400, { error: { code: 400, message: 'API key not valid. Please pass a valid API key.', errors: [{ reason: 'badRequest' }], status: 'INVALID_ARGUMENT', details: [{ reason: 'API_KEY_INVALID' }] } });
    }
    if (state.mode === 'api_disabled') return send(403, googleError(403, 'accessNotConfigured', 'YouTube Data API v3 has not been used in project 1 before or it is disabled.', 'PERMISSION_DENIED'));

    if (url.pathname === '/youtube/v3/i18nLanguages') return send(200, { kind: 'youtube#i18nLanguageListResponse', items: [] });

    if (url.pathname === '/youtube/v3/search') {
      const q = url.searchParams.get('q') ?? '';
      state.searches.push(q);
      if (state.mode === 'quota_exceeded') return send(403, googleError(403, 'quotaExceeded', 'The request cannot be completed because you have exceeded your quota.'));
      if (url.searchParams.get('type') !== 'video' || url.searchParams.get('videoEmbeddable') !== 'true') return send(400, googleError(400, 'invalidSearchFilter', 'bad filter'));
      const items = Array.from({ length: 3 }, (_, i) => {
        const id = fakeId(q, i);
        return {
          kind: 'youtube#searchResult',
          id: { kind: 'youtube#video', videoId: id },
          snippet: {
            title: `${q} &#39;Teste&#39; #${i + 1} &amp; mais`,
            channelTitle: 'HYBE LABELS (teste)',
            thumbnails: { medium: { url: i === 2 ? 'https://evil.example/x.jpg' : `https://i.ytimg.com/vi/${id}/mqdefault.jpg` } },
          },
        };
      });
      (items as unknown[]).push({ kind: 'youtube#searchResult', id: { kind: 'youtube#channel', channelId: 'UC123' }, snippet: { title: 'canal', channelTitle: 'x', thumbnails: {} } });
      return send(200, { kind: 'youtube#searchListResponse', items });
    }
    send(404, googleError(404, 'notFound', 'not found'));
  });

  await new Promise<void>((resolve) => server.listen(port, '127.0.0.1', resolve));
  const address = server.address();
  const base = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : port}`;
  return Object.assign(state, {
    apiBaseUrl: `${base}/youtube/v3`,
    oembedUrl: `${base}/oembed`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  });
}
