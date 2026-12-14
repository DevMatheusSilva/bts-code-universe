import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/render';

describe('Página de conquistas', () => {
  it('separa desbloqueadas (com data) das que faltam (com progresso)', async () => {
    renderApp('/conquistas');
    const done = await screen.findByRole('region', { name: 'Desbloqueadas' });
    expect(within(done).getByText('Primeira Nota Roxa')).toBeInTheDocument();
    expect(within(done).getByText('Debugging Queen')).toBeInTheDocument();
    expect(within(done).getAllByText(/desbloqueada em/i)).toHaveLength(2);

    const todo = screen.getByRole('region', { name: 'A conquistar' });
    expect(within(todo).getByText('ARMY Iniciante')).toBeInTheDocument();
    expect(within(todo).getByText('1/5')).toBeInTheDocument();
    expect(within(todo).getByRole('progressbar', { name: /ARMY Iniciante/ })).toBeInTheDocument();
    expect(screen.getByText(/2 de 3 desbloqueadas/)).toBeInTheDocument();
  });
});
