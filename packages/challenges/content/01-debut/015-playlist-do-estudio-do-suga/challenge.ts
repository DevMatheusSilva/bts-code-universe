import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 15,
  slug: 'playlist-do-estudio-do-suga',
  title: 'A Dupla de Faixas do Estúdio do Suga',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'two-pointers',
  secondaryTopics: ['sorting', 'arrays'],
  mechanic: 'max-pair-sum-at-most',

  story: `
Suga reservou o estúdio Genius Lab por um tempo exato — nem um segundo a mais, porque o próximo da fila é o RM,
que é pontualíssimo. Nessa sessão ele quer finalizar **exatamente duas faixas** diferentes da lista de demos.
Cada demo tem uma duração de mixagem, e a lista já vem **ordenada da mais curta para a mais longa** (organização
de produtor).

Suga quer aproveitar ao máximo o tempo reservado: escolher a dupla de faixas com a **maior duração total que
ainda caiba** na sessão. Se nenhuma dupla couber, ele vai dormir no sofá do estúdio mesmo.
`,

  statement: `
Você recebe \`durations\`, uma lista **ordenada em ordem crescente**, e um inteiro \`session\`.

Escolha dois índices **diferentes** \`i < j\` e considere a soma \`durations[i] + durations[j]\`. Retorne a
**maior soma possível que seja menor ou igual a \`session\`**. Se nenhuma dupla couber (ou houver menos de duas
faixas), retorne \`-1\`.

Tente resolver em O(n), aproveitando que a lista já está ordenada.
`,

  inputDescription: '`durations`: lista de inteiros positivos em ordem crescente. `session`: tempo disponível.',
  outputDescription: 'A maior soma de duas faixas distintas que não passa de `session`, ou `-1`.',
  constraints: ['0 ≤ len(durations) ≤ 3 · 10⁴', '1 ≤ durations[i] ≤ 10⁶', '`durations` está em ordem crescente (pode ter valores repetidos).', '1 ≤ session ≤ 2 · 10⁶'],
  learningObjectives: [
    'Aplicar a técnica de dois ponteiros em uma lista ordenada.',
    'Justificar por que mover um ponteiro descarta combinações com segurança.',
  ],

  examples: [
    { args: { durations: [3, 5, 8, 12, 20], session: 15 }, output: 15, explanation: '3 + 12 = 15 cabe exatamente. Não existe soma maior que 15 que caiba.' },
    { args: { durations: [4, 6, 9], session: 9 }, output: -1, explanation: 'A menor dupla possível (4 + 6 = 10) já passa de 9.' },
    { args: { durations: [5, 5, 7], session: 11 }, output: 10, explanation: '5 + 5 = 10 (faixas diferentes com a mesma duração valem). 5 + 7 = 12 não cabe.' },
  ],

  hints: [
    'A solução direta testa todos os pares: O(n²). Como usar o fato de a lista estar ordenada?',
    'Coloque um ponteiro no início (`lo`) e outro no fim (`hi`). Se a soma passa da sessão, a faixa em `hi` é longa demais para qualquer parceiro: mova `hi` para a esquerda.',
    'Se a soma cabe, ela é candidata. A faixa em `lo` com qualquer outro parceiro menor que `hi` daria soma menor — então mova `lo` para a direita. Pare quando `lo` encontrar `hi`.',
  ],

  signature: {
    functionName: 'best_session_pair',
    params: [
      { name: 'durations', type: 'list[int]' },
      { name: 'session', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Com a lista ordenada, dois ponteiros nas pontas eliminam um elemento a cada passo:

\`\`\`python
def best_session_pair(durations, session):
    lo, hi = 0, len(durations) - 1
    best = -1
    while lo < hi:
        total = durations[lo] + durations[hi]
        if total > session:
            hi -= 1            # durations[hi] não cabe nem com o menor parceiro
        else:
            best = max(best, total)
            lo += 1            # durations[lo] já teve o melhor parceiro possível
    return best
\`\`\`

Por que é seguro? Se \`total > session\`, qualquer par com \`hi\` e um índice maior que \`lo\` é ainda maior — o
elemento \`hi\` está descartado. Se \`total ≤ session\`, \`durations[hi]\` é o **maior** parceiro que cabe com \`lo\`;
qualquer outro par com \`lo\` dá menos. Cada passo descarta um elemento, então são no máximo n passos.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
