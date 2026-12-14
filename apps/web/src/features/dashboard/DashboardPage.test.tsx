import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { progressSummary } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import { API, server } from '@/test/server';

describe('Dashboard', () => {
  it('mostra o próximo desafio recomendado e o progresso real', async () => {
    renderApp('/');
    const card = await screen.findByRole('region', { name: /a coleção de photocards/i });
    expect(within(card).getByText(/próximo desafio recomendado/i)).toBeInTheDocument();
    expect(within(card).getByRole('link', { name: /começar/i })).toHaveAttribute('href', '/desafios/colecao-de-photocards');
    expect(screen.getByText('1/100')).toBeInTheDocument();
    expect(screen.getByText('3 dias')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Progresso geral' })).toHaveAttribute('aria-valuenow', '1');
    expect(screen.getByRole('link', { name: /#1 O Estoque de Leite de Banana/ })).toBeInTheDocument();

    const recent = await screen.findByRole('list', { name: 'Conquistas recentes' });
    const items = within(recent).getAllByRole('listitem');
    expect(items.map((i) => i.textContent)).toEqual(['Debugging Queen', 'Primeira Nota Roxa']);
  });

  it('comemora quando todos os publicados foram concluídos', async () => {
    server.use(http.get(`${API}/progress`, () => HttpResponse.json({ ...progressSummary, nextChallenge: null })));
    renderApp('/');
    expect(await screen.findByText(/concluiu todos os desafios publicados/i)).toBeInTheDocument();
  });

  it('mostra erro com opção de tentar de novo', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/progress`, () => {
        calls++;
        return calls === 1
          ? HttpResponse.json({ statusCode: 500, error: 'x', message: 'Algo deu errado do nosso lado.', path: '', timestamp: '' }, { status: 500 })
          : HttpResponse.json(progressSummary);
      }),
    );
    renderApp('/');
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Algo deu errado do nosso lado.');
    await userEvent.click(within(alert).getByRole('button', { name: /tentar de novo/i }));
    expect(await screen.findByText('1/100')).toBeInTheDocument();
  });
});
