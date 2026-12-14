import { useHealth } from './health';

/** Execução só fica disponível quando o backend relata o Judge0 configurado (PRD §6.4). */
export function useExecutionAvailability(): { available: boolean; checking: boolean; reason?: string } {
  const { data, isPending, isError } = useHealth();
  if (isPending) return { available: false, checking: true };
  if (isError || !data) return { available: false, checking: false, reason: 'Não foi possível falar com a API.' };
  const judge0 = data.checks.find((c) => c.name === 'judge0');
  if (judge0?.status === 'up') return { available: true, checking: false };
  return {
    available: false,
    checking: false,
    reason: judge0?.detail ?? 'O ambiente de execução (Judge0) não está configurado neste servidor.',
  };
}
