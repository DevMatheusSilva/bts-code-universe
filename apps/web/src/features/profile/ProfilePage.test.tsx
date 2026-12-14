import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { youtubeOff, youtubeOn } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import { API, server } from '@/test/server';

const KEY = 'AIzaSyTESTE_valid_key_00000000000abcd';

describe('Perfil → Integrações (chave do YouTube)', () => {
  it('salva a chave no servidor e mostra só o final dela', async () => {
    let sent: unknown;
    server.use(
      http.put(`${API}/settings/youtube`, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(youtubeOn);
      }),
    );
    renderApp('/perfil');
    const input = await screen.findByLabelText('Chave da YouTube Data API v3');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.type(input, KEY);
    await userEvent.click(screen.getByRole('button', { name: 'Verificar e salvar' }));
    expect(await screen.findByText('Busca do YouTube ativada')).toBeInTheDocument();
    expect(sent).toEqual({ apiKey: KEY });
    expect(screen.getByText('••••abcd')).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(KEY);
    expect(screen.queryByLabelText('Chave da YouTube Data API v3')).not.toBeInTheDocument();
  });

  it('mostra o erro quando o Google recusa a chave', async () => {
    server.use(
      http.put(`${API}/settings/youtube`, () =>
        HttpResponse.json({ statusCode: 503, message: 'A chave do YouTube foi recusada pelo Google. Confira a chave em Perfil → Integrações.', code: 'youtube_invalid_key' }, { status: 503 }),
      ),
    );
    renderApp('/perfil');
    await userEvent.type(await screen.findByLabelText('Chave da YouTube Data API v3'), 'AIzaErrada0000000000000000000000000');
    await userEvent.click(screen.getByRole('button', { name: 'Verificar e salvar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/recusada pelo Google/);
  });

  it('remove a chave configurada e mostra o uso diário', async () => {
    server.use(
      http.get(`${API}/settings/youtube`, () => HttpResponse.json(youtubeOn)),
      http.delete(`${API}/settings/youtube`, () => HttpResponse.json(youtubeOff)),
    );
    renderApp('/perfil');
    const usage = await screen.findByRole('progressbar', { name: 'Pesquisas usadas hoje' });
    expect(usage).toHaveAttribute('aria-valuenow', '2');
    expect(screen.getByText('2/80')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /remover/i }));
    expect(await screen.findByLabelText('Chave da YouTube Data API v3')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: /integrações/i })).queryByText('Busca do YouTube ativada')).not.toBeInTheDocument();
  });
});
