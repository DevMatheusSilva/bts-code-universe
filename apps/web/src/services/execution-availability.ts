import { useHealth } from './health';

/** Execução só fica disponível quando o backend relata o motor de execução pronto (PRD §6.4). */
export function useExecutionAvailability(): { available: boolean; checking: boolean; reason?: string } {
  const { data, isPending, isError } = useHealth();
  if (isPending) return { available: false, checking: true };
  if (isError || !data) return { available: false, checking: false, reason: 'Não foi possível falar com a API.' };
  const execution = data.checks.find((c) => c.name === 'execution');
  if (execution?.status === 'up') return { available: true, checking: false };
  return {
    available: false,
    checking: false,
    reason: execution?.detail ?? 'O ambiente de execução de código não está disponível.',
  };
}
