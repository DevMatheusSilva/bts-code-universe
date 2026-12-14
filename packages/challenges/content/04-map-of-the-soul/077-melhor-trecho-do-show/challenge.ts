import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 77,
  slug: 'melhor-trecho-do-show',
  title: 'O Trecho Mais Animado do Show',
  level: 'map-of-the-soul',
  difficulty: 'easy',
  primaryTopic: 'sliding-window',
  secondaryTopics: ['arrays', 'prefix-sums'],
  mechanic: 'fixed-window-max-sum',

  story: `
Depois do show em Seul, a equipe mediu o **volume dos gritos da plateia** a cada minuto. Para o teaser do DVD,
o editor precisa de um trecho de exatamente \`k\` minutos seguidos — e quer o trecho em que a plateia gritou
**mais no total** (o momento em que o V fez coração com as mãos, provavelmente).

O Suga, que odeia esperar renderização, pediu um método que não some \`k\` minutos de novo a cada posição
possível.
`,

  statement: `
Você recebe \`volume\` (uma medida por minuto) e \`k\`. Retorne o **índice inicial** do trecho de \`k\` minutos
consecutivos com a **maior soma**. Em caso de empate, o menor índice.
`,

  inputDescription: '`volume`: medidas por minuto. `k`: tamanho do trecho.',
  outputDescription: 'O índice inicial do melhor trecho.',
  constraints: ['1 ≤ k ≤ len(volume) ≤ 3 · 10⁴', '0 ≤ volume[i] ≤ 10⁴'],
  learningObjectives: [
    'Atualizar a soma de uma janela de tamanho fixo em O(1) ao deslizá-la.',
    'Tratar empates guardando apenas melhorias estritas.',
  ],

  examples: [
    { args: { volume: [1, 5, 2, 8, 3, 1], k: 3 }, output: 1, explanation: 'Somas das janelas: 8, 15, 13, 12. A maior começa no índice 1.' },
    { args: { volume: [4, 4, 4], k: 2 }, output: 0, explanation: 'Empate: o menor índice.' },
  ],

  hints: [
    'Somar cada janela do zero custa O(n · k).',
    'Ao deslizar a janela uma posição, entra `volume[i]` e sai `volume[i − k]`.',
    'Comece com a soma dos `k` primeiros e atualize a melhor só quando a nova soma for **estritamente** maior.',
  ],

  signature: {
    functionName: 'best_clip_start',
    params: [
      { name: 'volume', type: 'list[int]' },
      { name: 'k', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
A **janela deslizante** reaproveita o trabalho anterior: só a ponta que entra e a que sai mudam.

\`\`\`python
def best_clip_start(volume, k):
    window = sum(volume[:k])
    best, best_start = window, 0
    for i in range(k, len(volume)):
        window += volume[i] - volume[i - k]
        if window > best:
            best, best_start = window, i - k + 1
    return best_start
\`\`\`

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
