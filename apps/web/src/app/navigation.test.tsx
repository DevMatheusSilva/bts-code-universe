import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/render';

describe('navegação principal', () => {
  it('renderiza o início com saudação e mensagem de incentivo', async () => {
    renderApp('/');
    expect(await screen.findByRole('heading', { level: 1, name: /bem-vinda de volta/i })).toBeInTheDocument();
  });

  it('navega para cada área pela barra lateral', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/');
    const [sidebarNav] = screen.getAllByRole('navigation', { name: /navegação principal/i });

    const cases: Array<[RegExp, string, RegExp]> = [
      [/aprender/i, '/aprender', /cinco eras/i],
      [/desafios/i, '/desafios', /arena de desafios/i],
      [/sala de música/i, '/musica', /trilha sonora/i],
      [/conquistas/i, '/conquistas', /^conquistas$/i],
      [/perfil/i, '/perfil', /perfil e configurações/i],
    ];
    for (const [link, path, heading] of cases) {
      await user.click(within(sidebarNav!).getByRole('link', { name: link }));
      expect(router.state.location.pathname).toBe(path);
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
    }
  });

  it('marca o item ativo com aria-current', async () => {
    renderApp('/aprender');
    const [sidebarNav] = screen.getAllByRole('navigation', { name: /navegação principal/i });
    expect(within(sidebarNav!).getByRole('link', { name: /aprender/i })).toHaveAttribute('aria-current', 'page');
  });

  it('mostra os 5 níveis na trilha', async () => {
    renderApp('/aprender');
    expect(await screen.findByRole('heading', { level: 2, name: 'BTS Legend' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').filter((li) => /^Nível \d/.test(li.textContent ?? ''))).toHaveLength(5);
  });

  it('oferece link para pular ao conteúdo', () => {
    renderApp('/');
    expect(screen.getByRole('link', { name: /pular para o conteúdo/i })).toHaveAttribute('href', '#conteudo');
  });

  it('mostra página amigável para rotas inexistentes', async () => {
    renderApp('/nao-existe');
    expect(await screen.findByText(/se perdeu no universo/i)).toBeInTheDocument();
  });
});
