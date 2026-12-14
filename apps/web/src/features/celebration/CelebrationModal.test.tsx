import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { submitAccepted } from '@/test/fixtures';
import { CelebrationModal } from './CelebrationModal';

describe('CelebrationModal', () => {
  it('continua aberto no StrictMode (efeitos montados duas vezes) e fecha só pela pessoa', async () => {
    const onClose = vi.fn();
    render(
      <StrictMode>
        <MemoryRouter>
          <CelebrationModal celebration={submitAccepted.submission.celebration!} nextChallenge={submitAccepted.submission.nextChallenge} onClose={onClose} />
        </MemoryRouter>
      </StrictMode>,
    );
    expect(screen.getByRole('dialog', { name: 'A Coleção de Photocards' })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: /próximo desafio/i })).toHaveAttribute('href', '/desafios/proximo');
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
