import { Music2 } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function MusicPage() {
  return (
    <>
      <PageHeader eyebrow="Sala de Música" title="Trilha sonora para codar" description="Busque e ouça músicas do BTS sem sair da plataforma." />
      <EmptyState icon={Music2} title="A sala está sendo montada">
        Busca, player incorporado, favoritos e histórico chegam na Fase 5.
      </EmptyState>
    </>
  );
}
