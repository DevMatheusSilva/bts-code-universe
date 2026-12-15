import { useHealth } from '@/services/health';
import { cn } from '../ui/cn';

/** Indicador real do estado da API e da execução de código (sem mock). */
export function ApiStatus() {
  const { data, isError, isPending } = useHealth();

  let tone = 'bg-faint';
  let label = 'Verificando servidor…';
  if (isError) {
    tone = 'bg-error';
    label = 'Servidor indisponível';
  } else if (data) {
    const execution = data.checks.find((c) => c.name === 'execution');
    if (data.status !== 'ok') {
      tone = 'bg-error';
      label = 'Banco de dados indisponível';
    } else if (execution?.status === 'down') {
      tone = 'bg-warning';
      label = 'Ambiente de execução fora do ar';
    } else if (execution?.status !== 'up') {
      tone = 'bg-warning';
      label = 'Execução de código não configurada';
    } else {
      tone = 'bg-success';
      label = 'Tudo pronto para codar';
    }
  }

  return (
    <p
      className="flex items-center gap-2 text-xs text-muted"
      role="status"
      aria-live="polite"
      title={data?.checks.find((c) => c.name === 'execution')?.detail}
    >
      <span aria-hidden className={cn('size-2 rounded-full', tone, isPending && 'animate-pulse')} />
      {label}
    </p>
  );
}
