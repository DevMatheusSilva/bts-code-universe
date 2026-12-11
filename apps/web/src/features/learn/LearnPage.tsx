import { LEVELS } from '@bts/shared';
import { PageHeader } from '@/components/ui/PageHeader';

export function LearnPage() {
  return (
    <>
      <PageHeader
        eyebrow="Trilha de aprendizado"
        title="Cinco eras, cem desafios"
        description="Uma progressão do básico ao lendário. Todos os níveis ficam abertos: a trilha só recomenda a ordem."
      />
      <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {LEVELS.map((level) => (
          <li key={level.slug} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Nível {level.order}</p>
            <h2 className="mt-1 text-lg font-semibold">{level.name}</h2>
            <p className="mt-2 text-sm text-muted">{level.totalChallenges} desafios</p>
          </li>
        ))}
      </ol>
    </>
  );
}
