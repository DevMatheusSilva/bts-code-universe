import { DIFFICULTY_LABELS, type Difficulty } from '@bts/shared';
import { Badge } from './Badge';

const TONE = { easy: 'success', medium: 'warning', hard: 'error' } as const;

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return <Badge tone={TONE[difficulty]}>{DIFFICULTY_LABELS[difficulty]}</Badge>;
}
