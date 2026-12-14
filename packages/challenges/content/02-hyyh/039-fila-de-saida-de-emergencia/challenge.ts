import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 39,
  slug: 'fila-de-saida-de-emergencia',
  title: 'O Simulado de Evacuação do Dormitório',
  level: 'hyyh',
  difficulty: 'easy',
  primaryTopic: 'queues',
  secondaryTopics: ['simulation', 'math'],
  mechanic: 'time-for-kth-in-cyclic-queue',

  story: `
Dia de simulado de incêndio no dormitório. Cada pessoa precisa levar algumas **caixas de pertences** para fora
(o Jin tem 9 caixas de skincare; o Suga, 1 travesseiro). Só existe **uma porta**, e ela deixa passar uma caixa
por segundo. Para ser justo, a regra é de fila: quem está na frente passa **uma caixa**, e se ainda tiver caixas,
volta para o **fim da fila**.

O bombeiro quer saber exatamente **em que segundo a pessoa na posição \`k\`** termina de carregar tudo — é o
Jungkook, que prometeu ajudar todo mundo depois.
`,

  statement: `
Você recebe \`boxes\`, onde \`boxes[i]\` é quantas caixas a pessoa na posição \`i\` da fila precisa carregar, e um
índice \`k\`.

A cada segundo, a pessoa da frente passa uma caixa pela porta. Se ainda tiver caixas, ela vai para o fim da fila;
se não, sai. Retorne o **segundo** (contando a partir de 1) em que a pessoa \`k\` passa sua última caixa.
`,

  inputDescription: '`boxes`: caixas por pessoa, na ordem inicial da fila. `k`: posição inicial da pessoa observada.',
  outputDescription: 'O instante em que a pessoa `k` termina.',
  constraints: ['1 ≤ len(boxes) ≤ 3 · 10⁴', '1 ≤ boxes[i] ≤ 10⁴', '0 ≤ k < len(boxes)'],
  learningObjectives: [
    'Simular uma fila e, depois, encontrar uma fórmula que evita a simulação.',
    'Raciocinar sobre quantas vezes cada pessoa passa pela porta antes de `k` terminar.',
  ],

  examples: [
    { args: { boxes: [2, 3, 2], k: 2 }, output: 6, explanation: 'Segundos: 1→#0, 2→#1, 3→#2, 4→#0 (sai), 5→#1, 6→#2 (sai). A pessoa #2 termina no segundo 6.' },
    { args: { boxes: [5, 1, 1, 1], k: 0 }, output: 8, explanation: 'Os outros três saem na primeira volta; depois só sobra o #0: 4 + 4 = 8.' },
  ],

  hints: [
    'Simular com `deque` funciona, mas o total de segundos pode chegar a 3 · 10⁸. Dá para contar sem simular?',
    'Quando `k` termina, ele passou `boxes[k]` vezes. Quem está **antes** dele na fila passou no máximo `boxes[k]` vezes; quem está **depois**, no máximo `boxes[k] − 1` (a última volta de `k` acaba antes deles).',
    'Some `min(boxes[i], boxes[k])` para `i ≤ k` e `min(boxes[i], boxes[k] − 1)` para `i > k`.',
  ],

  signature: {
    functionName: 'exit_time',
    params: [
      { name: 'boxes', type: 'list[int]' },
      { name: 'k', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
A simulação é a forma natural de pensar, mas pode passar de 10⁸ passos. Contando por pessoa:

- quem estava **antes ou na posição k** passa pela porta até \`boxes[k]\` vezes antes de k terminar (ou menos, se
  acabar antes);
- quem estava **depois** de k passa no máximo \`boxes[k] − 1\` vezes, porque na última volta k termina antes.

\`\`\`python
def exit_time(boxes, k):
    target = boxes[k]
    total = 0
    for i, b in enumerate(boxes):
        total += min(b, target) if i <= k else min(b, target - 1)
    return total
\`\`\`

É um padrão valioso: **simule para entender, depois conte para ganhar velocidade**.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
