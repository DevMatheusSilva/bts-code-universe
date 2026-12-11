import { UserRound } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function ProfilePage() {
  return (
    <>
      <PageHeader eyebrow="Perfil" title="Perfil e configurações" />
      <EmptyState icon={UserRound} title="Em breve">
        Nome de exibição, histórico de submissões e preferências.
      </EmptyState>
    </>
  );
}
