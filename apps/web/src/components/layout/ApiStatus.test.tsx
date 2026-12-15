import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/render';
import { API, healthOk, server } from '@/test/server';

describe('indicador de status da API', () => {
  it('indica tudo pronto quando banco e execução estão ok', async () => {
    renderApp('/');
    expect(await screen.findByText(/tudo pronto para codar/i)).toBeInTheDocument();
  });

  it('avisa quando a execução de código não está configurada', async () => {
    server.use(
      http.get(`${API}/health`, () =>
        HttpResponse.json({ ...healthOk, checks: [{ name: 'database', status: 'up' }, { name: 'execution', status: 'not_configured' }] }),
      ),
    );
    renderApp('/');
    expect(await screen.findByText(/execução de código não configurada/i)).toBeInTheDocument();
  });

  it('distingue execução fora do ar de execução não configurada', async () => {
    server.use(
      http.get(`${API}/health`, () =>
        HttpResponse.json({ ...healthOk, checks: [{ name: 'database', status: 'up' }, { name: 'execution', status: 'down', detail: 'O Python falhou ao iniciar.' }] }),
      ),
    );
    renderApp('/');
    expect(await screen.findByText(/ambiente de execução fora do ar/i)).toBeInTheDocument();
  });

  it('avisa quando o servidor está fora do ar', async () => {
    server.use(http.get(`${API}/health`, () => HttpResponse.error()));
    renderApp('/');
    expect(await screen.findByText(/servidor indisponível/i)).toBeInTheDocument();
  });
});
