import { afterEach, describe, expect, it, vi } from 'vitest';

describe('api-client no app desktop', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('usa a URL e o token que o shell Tauri injeta na página', async () => {
    const fetchMock = vi.fn(async () => new Response('{"ok":true}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('__BTS_API_URL__', 'http://127.0.0.1:41000/api');
    vi.stubGlobal('__BTS_API_TOKEN__', 'abc123');
    const { api } = await import('./api-client');

    await api.post('/submissions/run', { x: 1 });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:41000/api/submissions/run',
      expect.objectContaining({ headers: expect.objectContaining({ 'X-BTS-Token': 'abc123', 'Content-Type': 'application/json' }) }),
    );
  });

  it('no navegador não manda token', async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const { api } = await import('./api-client');

    await api.get('/health');
    expect(fetchMock.mock.calls[0]![1].headers).not.toHaveProperty('X-BTS-Token');
  });
});
