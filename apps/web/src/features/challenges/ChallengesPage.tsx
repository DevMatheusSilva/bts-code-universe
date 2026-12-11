import { ListChecks } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function ChallengesPage() {
  return (
    <>
      <PageHeader eyebrow="Desafios" title="Arena de desafios" description="Navegue, filtre e escolha seu próximo problema." />
      <EmptyState icon={ListChecks} title="Os desafios estão chegando">
        A listagem com filtros por nível, dificuldade e tópico chega na Fase 2.
      </EmptyState>
    </>
  );
}
