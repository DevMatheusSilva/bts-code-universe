import type { CelebrationInfo, ChallengeLink } from '@bts/shared';
import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router';
import { CELEBRATION_ART } from '@/assets/celebration';
import { AchievementIcon } from '@/components/ui/AchievementIcon';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Confetti } from './Confetti';
import { celebrationMessage } from './messages';

interface Props {
  celebration: CelebrationInfo;
  nextChallenge: ChallengeLink | null;
  onClose: () => void;
}

/**
 * Comemoração da primeira conclusão (PRD §7). <dialog> nativo: foco preso no modal, Esc fecha,
 * o conteúdo atrás fica inerte. Arte e mensagens são fan-made (aviso visível).
 */
export function CelebrationModal({ celebration, nextChallenge, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const message = useMemo(() => celebrationMessage(celebration.milestones), [celebration]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (dialog.open) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    // Sem close() na limpeza: ele dispara o evento "close" → onClose, e no StrictMode (que monta,
    // desmonta e remonta efeitos) isso fechava a comemoração na hora. Ao desmontar, o <dialog> sai do
    // DOM e da camada superior sozinho.
  }, []);

  const next = celebration.nextMilestone;

  return (
    <dialog
      ref={ref}
      aria-labelledby="comemoracao-titulo"
      aria-describedby="comemoracao-mensagem"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(92vw,30rem)] overflow-visible rounded-[1.75rem] border border-primary/40 bg-surface p-0 text-text shadow-glow backdrop:bg-bg/80 backdrop:backdrop-blur-sm"
    >
      <div className="relative overflow-hidden rounded-[1.75rem] px-6 pb-6 pt-4 text-center">
        <Confetti />
        <img src={CELEBRATION_ART.src} alt={CELEBRATION_ART.alt} className="animate-pop mx-auto size-44 sm:size-52" />
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Desafio concluído</p>
        <h2 id="comemoracao-titulo" className="mt-1 text-xl font-semibold sm:text-2xl">{celebration.challengeTitle}</h2>
        <p id="comemoracao-mensagem" className="mt-3 text-lg text-accent">{message}</p>

        <div className="mt-5 rounded-2xl border border-line-soft bg-elevated/50 p-4 text-left">
          <div className="flex justify-between text-sm">
            <span className="font-semibold">{next ? 'Próximo marco' : 'Universo completo'}</span>
            <span className="font-mono text-muted">
              {next ? `${next.current}/${next.target}` : `${celebration.completedCount}/${celebration.totalChallenges}`}
            </span>
          </div>
          <ProgressBar
            className="mt-2"
            value={next ? next.current : celebration.completedCount}
            max={next ? next.target : celebration.totalChallenges}
            label="Progresso até o próximo marco"
          />
          <p className="mt-2 text-xs text-muted">
            {celebration.completedCount} de {celebration.totalChallenges} desafios concluídos no total.
          </p>
        </div>

        {celebration.newAchievements.length > 0 && (
          <section aria-label="Conquistas desbloqueadas" className="mt-4 text-left">
            <p className="mb-2 text-sm font-semibold">Conquista{celebration.newAchievements.length > 1 ? 's' : ''} desbloqueada{celebration.newAchievements.length > 1 ? 's' : ''}!</p>
            <ul className="space-y-2">
              {celebration.newAchievements.map((a) => (
                <li key={a.slug} className="flex items-center gap-3 rounded-xl border border-warning/30 bg-warning/10 px-3 py-2">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-warning/20 text-warning">
                    <AchievementIcon name={a.icon} className="size-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{a.name}</span>
                    <span className="block text-xs text-muted">{a.description}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-6 flex flex-col-reverse justify-center gap-2 sm:flex-row">
          <Button variant="secondary" onClick={onClose} autoFocus>Continuar</Button>
          {nextChallenge && (
            <Link
              to={`/desafios/${nextChallenge.slug}`}
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-strong"
            >
              Próximo desafio <ArrowRight aria-hidden className="size-4" />
            </Link>
          )}
        </div>
        <p className="mt-5 text-[0.7rem] leading-snug text-faint">
          Ilustração e mensagens fan-made, criadas para este projeto não oficial. Não são falas nem imagens do Jungkook, do BTS ou da BIGHIT MUSIC.
        </p>
      </div>
    </dialog>
  );
}
