import { Music2 } from 'lucide-react';
import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { YoutubeKeySettings } from './YoutubeKeySettings';

export function ProfilePage() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView?.({ block: 'start' });
  }, [hash]);

  return (
    <>
      <PageHeader eyebrow="Perfil" title="Perfil e configurações" />
      <Card id="integracoes" aria-labelledby="integracoes-titulo" className="scroll-mt-6">
        <h2 id="integracoes-titulo" className="flex items-center gap-2 text-lg font-semibold">
          <Music2 aria-hidden className="size-5 text-secondary" /> Integrações · YouTube
        </h2>
        <p className="mb-5 mt-1 text-sm text-muted">Busca de músicas na Sala de Música.</p>
        <YoutubeKeySettings />
      </Card>
    </>
  );
}
