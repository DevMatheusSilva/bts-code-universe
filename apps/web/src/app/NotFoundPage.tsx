import { Compass } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/ui/EmptyState';

export function NotFoundPage() {
  return (
    <EmptyState icon={Compass} title="Essa página se perdeu no universo">
      <Link to="/" className="font-semibold text-accent underline-offset-4 hover:underline">
        Voltar para o início
      </Link>
    </EmptyState>
  );
}
