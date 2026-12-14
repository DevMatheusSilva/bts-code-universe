import type { Milestone } from '@bts/shared';

/**
 * Mensagens de comemoração (PRD §7.2). São escritas pelo app, com carinho de fã —
 * não são falas do Jungkook nem de ninguém do BTS.
 */
export const GENERAL_MESSAGES = [
  'Você conseguiu, ARMY!',
  'Mais um desafio conquistado! 💜',
  'Seu esforço está dando resultado!',
  'Esse debugging deixaria qualquer golden maknae impressionado!',
  'Continue assim — você está ficando cada vez mais forte!',
  'Imagina essa solução tocando no estádio: aplausos garantidos!',
  'Passo a passo, linha por linha. Que orgulho!',
  'Todos os testes passaram. Pode comemorar!',
] as const;

const MILESTONE_MESSAGES: Record<Milestone['kind'], (m: Milestone) => string> = {
  first_challenge: () => 'Seu primeiro desafio! Esse é o seu debut no universo dos algoritmos. 💜',
  completed_5: () => 'Cinco desafios concluídos! A turnê está só começando.',
  completed_10: () => 'Dez desafios! Isso já é um álbum completo de soluções.',
  completed_25: () => 'Vinte e cinco desafios! Um quarto do universo é seu.',
  completed_50: () => 'Cinquenta desafios! Metade da jornada — que trajetória!',
  first_medium: () => 'Primeiro desafio médio vencido! Você subiu de nível.',
  first_hard: () => 'Primeiro desafio difícil! Isso é coisa de lenda.',
  level_completed: (m) => `Você concluiu a ${m.levelName ?? 'era inteira'}! Uma era inteira dominada.`,
  all_completed: () => 'Os 100 desafios! Você é oficialmente uma Lenda Roxa. 💜',
};

/** Prioriza a mensagem do marco mais marcante; sem marco, sorteia uma geral. */
export function celebrationMessage(milestones: Milestone[], random: () => number = Math.random): string {
  const priority: Milestone['kind'][] = ['all_completed', 'level_completed', 'first_hard', 'completed_50', 'completed_25', 'completed_10', 'first_medium', 'completed_5', 'first_challenge'];
  for (const kind of priority) {
    const m = milestones.find((x) => x.kind === kind);
    if (m) return MILESTONE_MESSAGES[kind](m);
  }
  return GENERAL_MESSAGES[Math.floor(random() * GENERAL_MESSAGES.length)]!;
}

/** Feedback menor para quem resolve de novo um desafio já concluído (PRD §7.3). */
export const REPEAT_MESSAGES = [
  'Aceito de novo — o desafio continua concluído. 💜',
  'Revisitar também é aprender. Aceito!',
  'De novo e com estilo. Aceito!',
] as const;
