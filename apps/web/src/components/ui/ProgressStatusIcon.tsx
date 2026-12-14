import type { ProgressStatus } from '@bts/shared';
import { CircleCheck, CircleDashed, CircleDot } from 'lucide-react';

const LABEL: Record<ProgressStatus, string> = {
  completed: 'Concluído',
  in_progress: 'Em andamento',
  not_started: 'Não iniciado',
};

export function ProgressStatusIcon({ status, className = 'size-5' }: { status: ProgressStatus; className?: string }) {
  const Icon = status === 'completed' ? CircleCheck : status === 'in_progress' ? CircleDot : CircleDashed;
  const color = status === 'completed' ? 'text-success' : status === 'in_progress' ? 'text-warning' : 'text-faint';
  return (
    <span title={LABEL[status]} className="inline-flex">
      <Icon aria-hidden className={`${className} ${color}`} />
      <span className="sr-only">{LABEL[status]}</span>
    </span>
  );
}

export const PROGRESS_STATUS_LABEL = LABEL;
