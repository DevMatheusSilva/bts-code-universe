import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { summaries } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import { API, server } from '@/test/server';

describe('Listagem de desafios', () => {
  it('lista os desafios publicados com status e destaca o próximo', async () => {
    renderApp('/desafios');
    const list = await screen.findByRole('list', { name: 'Desafios' });
    const items = within(list).getAllByRole('link');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Concluído');
    expect(items[1]).toHaveTextContent('Próximo');
    expect(screen.getByText(/2 de 100 desafios publicados/)).toBeInTheDocument();
  });

  it('filtra pela URL e envia o filtro à API', async () => {
    const seen: string[] = [];
    server.use(
      http.get(`${API}/challenges`, ({ request }) => {
        const url = new URL(request.url);
        seen.push(url.search);
        return HttpResponse.json(url.searchParams.get('difficulty') === 'hard' ? [] : summaries);
      }),
    );
    const { router } = renderApp('/desafios');
    await screen.findByRole('list', { name: 'Desafios' });
    await userEvent.selectOptions(screen.getByLabelText('Dificuldade'), 'hard');
    expect(router.state.location.search).toBe('?dificuldade=hard');
    expect(await screen.findByText(/nenhum desafio com esses filtros/i)).toBeInTheDocument();
    expect(seen).toContain('?difficulty=hard');

    await userEvent.click(screen.getByRole('button', { name: /limpar filtros/i }));
    expect(router.state.location.search).toBe('');
    expect(await screen.findByRole('list', { name: 'Desafios' })).toBeInTheDocument();
  });

  it('oferece os tópicos existentes no banco', async () => {
    renderApp('/desafios');
    await screen.findByRole('list', { name: 'Desafios' });
    const options = within(screen.getByLabelText('Tópico')).getAllByRole('option').map((o) => o.textContent);
    expect(options).toEqual(['Todos', 'Hash Maps', 'Hash Sets', 'Laços']);
  });
});
