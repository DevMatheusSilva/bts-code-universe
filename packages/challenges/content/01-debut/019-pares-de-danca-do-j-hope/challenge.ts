import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 19,
  slug: 'pares-de-danca-do-j-hope',
  title: 'Os Holofotes do J-Hope',
  level: 'debut',
  difficulty: 'medium',
  primaryTopic: 'two-pointers',
  secondaryTopics: ['sorting', 'arrays'],
  mechanic: 'min-pairs-under-limit',

  story: `
Para o grande final do show, o J-Hope coreografou uma entrada em que **dançarinos sobem ao palco por
plataformas elevatórias**. Cada plataforma leva **no máximo duas pessoas** e aguenta um peso máximo \`limit\` —
o engenheiro foi bem claro, e o RM leu o manual duas vezes.

Cada dançarino tem um peso (com figurino, botas e o colete de LED que pesa uma tonelada). O J-Hope quer usar o
**menor número de plataformas** possível, porque cada uma tem um holofote próprio e a conta de luz do estádio
já está assustando a produção.
`,

  statement: `
Você recebe \`weights\` (peso de cada dançarino, em qualquer ordem) e \`limit\`. Cada plataforma leva **uma ou duas**
pessoas, desde que a soma dos pesos não passe de \`limit\`. Todo dançarino tem peso ≤ \`limit\`.

Retorne o **número mínimo de plataformas** para levar todos ao palco.
`,

  inputDescription: '`weights`: lista de pesos (inteiros). `limit`: peso máximo por plataforma.',
  outputDescription: 'O menor número de plataformas necessário.',
  constraints: ['0 ≤ len(weights) ≤ 3 · 10⁴', '1 ≤ weights[i] ≤ limit ≤ 3 · 10⁴'],
  learningObjectives: [
    'Ordenar para viabilizar a técnica de dois ponteiros.',
    'Usar uma escolha gulosa simples e entender por que ela é ótima.',
  ],

  examples: [
    { args: { weights: [70, 50, 80, 50], limit: 100 }, output: 3, explanation: 'Ordenado: 50, 50, 70, 80. O 80 vai sozinho, o 70 vai sozinho, e os dois de 50 dividem uma plataforma.' },
    { args: { weights: [30, 60, 40, 70], limit: 100 }, output: 2, explanation: '30 + 70 e 40 + 60: duas plataformas cheias.' },
    { args: { weights: [100, 100], limit: 100 }, output: 2, explanation: 'Cada um ocupa a plataforma inteira.' },
  ],

  hints: [
    'O mais pesado de todos precisa de uma plataforma. Com quem ele poderia dividir?',
    'Se ele não cabe nem com o mais leve, não cabe com ninguém: vai sozinho. Se cabe com o mais leve, junte os dois.',
    'Ordene e use dois ponteiros: `lo` no mais leve, `hi` no mais pesado. Cada passo usa uma plataforma e sempre move `hi`; move `lo` só quando os dois cabem juntos.',
  ],

  signature: {
    functionName: 'min_platforms',
    params: [
      { name: 'weights', type: 'list[int]' },
      { name: 'limit', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
O mais pesado sempre precisa de uma plataforma. A melhor chance de ele ter companhia é com o **mais leve**: se
nem o mais leve cabe com ele, ninguém cabe. Se cabe, colocar os dois juntos nunca piora a resposta (qualquer
outra pessoa que dividiria com o pesado poderia trocar de lugar com o leve).

\`\`\`python
def min_platforms(weights, limit):
    w = sorted(weights)
    lo, hi = 0, len(w) - 1
    platforms = 0
    while lo <= hi:
        if w[lo] + w[hi] <= limit:
            lo += 1          # o mais leve vai junto
        hi -= 1              # o mais pesado sobe de qualquer jeito
        platforms += 1
    return platforms
\`\`\`

Esse é um **argumento guloso**: a escolha local (parear o mais pesado com o mais leve) é sempre segura. Você vai
ver essa ideia formalizada no Nível 4.

**Complexidade:** O(n log n) pela ordenação; o laço é O(n). Espaço O(n) para a cópia ordenada.
`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
});
