import { Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { encouragementFor } from './encouragements';

export function DashboardPage() {
  const encouragement = useMemo(() => encouragementFor(new Date()), []);

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/25 blur-3xl" />
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Início</p>
        <h1 className="text-2xl font-semibold sm:text-4xl">
          Bem-vinda de volta, <span className="text-gradient">ARMY</span>!
        </h1>
        <p className="mt-3 max-w-xl text-muted">Pronta para mais um desafio?</p>
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-elevated px-4 py-2 text-sm text-accent">
          <Sparkles aria-hidden className="size-4" />
          {encouragement}
        </p>
      </Card>

      <section aria-labelledby="progresso" className="card p-6">
        <h2 id="progresso" className="text-lg font-semibold">Seu progresso</h2>
        <p className="mt-2 text-sm text-muted">
          O painel de progresso aparece assim que o banco de desafios for carregado (Fase 2).
        </p>
      </section>
    </div>
  );
}
