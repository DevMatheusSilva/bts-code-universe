/**
 * Mensagens de incentivo inspiradas no universo BTS (PRD §5). São frases do próprio app,
 * escritas por fãs — não citações atribuídas aos integrantes.
 */
export const ENCOURAGEMENTS = [
  'Um passo de cada vez. Você consegue!',
  'Até os algoritmos mais difíceis ficam mais fáceis com prática.',
  'O JK acredita nas suas habilidades de depuração!',
  'Errar faz parte do processo. Cada bug é uma pista.',
  'Seu ritmo é o ritmo certo. Sem pressa, com carinho.',
  'Hoje vale mais um pequeno progresso do que nenhum.',
  'Respira, lê o enunciado de novo e tenta mais uma vez. 💜',
  'Toda grande carreira começou com um primeiro "print".',
] as const;

/** Escolhe uma mensagem estável por dia (não muda a cada render). */
export function encouragementFor(date: Date): string {
  const day = Math.floor(date.getTime() / 86_400_000);
  return ENCOURAGEMENTS[day % ENCOURAGEMENTS.length]!;
}
