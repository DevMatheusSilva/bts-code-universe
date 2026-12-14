import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/render';

describe('Trilha de aprendizado', () => {
  it('mostra progresso real por nível e os desafios publicados', async () => {
    renderApp('/aprender');
    const debut = await screen.findByRole('listitem', { name: 'Debut Era' });
    expect(within(debut).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
    expect(within(debut).getByText('1/20')).toBeInTheDocument();
    expect(within(debut).getAllByRole('link')).toHaveLength(2);
    expect(within(debut).getByText(/mais 18 desafios chegando/i)).toBeInTheDocument();
    const legend = screen.getByRole('listitem', { name: 'BTS Legend' });
    expect(within(legend).getByText(/ainda estão sendo escritos/i)).toBeInTheDocument();
  });
});
