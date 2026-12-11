import { Trophy } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function AchievementsPage() {
  return (
    <>
      <PageHeader eyebrow="Hall da Fama" title="Conquistas" description="Cada conquista celebra um passo real na sua jornada." />
      <EmptyState icon={Trophy} title="Suas conquistas aparecerão aqui">
        O sistema de conquistas chega na Fase 4.
      </EmptyState>
    </>
  );
}
