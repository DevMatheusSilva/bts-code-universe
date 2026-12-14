import { CloudOff, RotateCcw } from 'lucide-react';
import { ApiError } from '@/services/api-client';
import { Button } from './Button';

/** Estado de erro honesto, com mensagem clara e opção de tentar de novo (PRD §16). */
export function ErrorState({ error, onRetry, title = 'Não foi possível carregar' }: { error: unknown; onRetry?: () => void; title?: string }) {
  const message = error instanceof ApiError ? error.message : 'Ocorreu um erro inesperado.';
  return (
    <div role="alert" className="card flex flex-col items-center px-6 py-10 text-center">
      <CloudOff aria-hidden className="mb-3 size-8 text-error" />
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-muted">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-5" onClick={onRetry}>
          <RotateCcw aria-hidden className="size-4" /> Tentar de novo
        </Button>
      )}
    </div>
  );
}
