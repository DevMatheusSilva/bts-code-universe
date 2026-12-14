import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 29,
  slug: 'timer-perfeito-do-ramen',
  title: 'O Fogão Perfeito do Jin',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'binary-search',
  secondaryTopics: ['math'],
  mechanic: 'min-speed-binary-search-answer',

  story: `
O Jin vai cozinhar ramen para o staff inteiro depois do show. Cada **panela** tem uma quantidade de porções de
macarrão, e o fogão novo tem uma regulagem de potência: na potência \`p\`, ele cozinha \`p\` porções por minuto —
mas só de **uma panela por vez**. Se uma panela tem menos de \`p\` porções, ela termina naquele minuto e o fogão
fica parado até o minuto seguinte (o Jin aproveita para fazer uma piada).

O show acaba em \`minutes\` minutos e todo mundo chega com fome. Potência alta gasta gás e faz barulho (o Suga está
dormindo no quarto ao lado), então o Jin quer a **menor potência** que termine todas as panelas a tempo.
`,

  statement: `
Você recebe \`pots\` (porções em cada panela) e \`minutes\`. Com potência \`p\`, a panela com \`x\` porções leva
\`ceil(x / p)\` minutos; as panelas são cozidas uma depois da outra.

Retorne o **menor inteiro \`p ≥ 1\`** tal que a soma de \`ceil(x / p)\` para todas as panelas seja \`≤ minutes\`.
É garantido que \`minutes ≥ len(pots)\` (então sempre existe resposta).
`,

  inputDescription: '`pots`: lista de inteiros positivos (porções por panela). `minutes`: tempo disponível.',
  outputDescription: 'A menor potência inteira que cozinha tudo a tempo.',
  constraints: ['1 ≤ len(pots) ≤ 10⁴', '1 ≤ pots[i] ≤ 10⁹', 'len(pots) ≤ minutes ≤ 10⁹'],
  learningObjectives: [
    'Aplicar busca binária **sobre a resposta** (e não sobre uma lista).',
    'Reconhecer a monotonicidade: se a potência p dá conta, qualquer p maior também dá.',
    'Calcular teto de divisão inteira sem `float`: `(x + p - 1) // p`.',
  ],

  examples: [
    { args: { pots: [3, 6, 7, 11], minutes: 8 }, output: 4, explanation: 'Com p = 4: 1 + 2 + 2 + 3 = 8 minutos. Com p = 3: 1 + 2 + 3 + 4 = 10 > 8.' },
    { args: { pots: [30, 11, 23, 4, 20], minutes: 5 }, output: 30, explanation: 'Com 5 minutos e 5 panelas, cada panela precisa terminar em 1 minuto: p tem que ser a maior panela.' },
    { args: { pots: [30, 11, 23, 4, 20], minutes: 6 }, output: 23, explanation: 'Com p = 23 a panela de 30 leva 2 minutos e as outras 1: total 6.' },
  ],

  hints: [
    'Testar p = 1, 2, 3, … até funcionar pode precisar de 10⁹ tentativas.',
    'Se uma potência funciona, qualquer potência maior também funciona. Isso permite busca binária no intervalo [1, max(pots)].',
    'Para cada `mid`, calcule o tempo total com `(x + mid - 1) // mid`. Se couber, a resposta é `mid` ou menor (`hi = mid`); senão, `lo = mid + 1`.',
  ],

  signature: {
    functionName: 'min_stove_power',
    params: [
      { name: 'pots', type: 'list[int]' },
      { name: 'minutes', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
O espaço de respostas é \`1 … max(pots)\` (com \`max(pots)\`, cada panela leva 1 minuto, e \`minutes ≥ len(pots)\`).
A função "a potência p dá conta?" é **monotônica**: falsa para potências pequenas, verdadeira a partir de algum
ponto. Busca binária encontra esse ponto:

\`\`\`python
def min_stove_power(pots, minutes):
    def fits(p):
        return sum((x + p - 1) // p for x in pots) <= minutes
    lo, hi = 1, max(pots)
    while lo < hi:
        mid = (lo + hi) // 2
        if fits(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
\`\`\`

Esse padrão — **busca binária na resposta** — aparece em muitos problemas de "qual o menor/maior valor que
satisfaz uma condição". O teto inteiro \`(x + p - 1) // p\` evita erros de arredondamento de \`float\`.

**Complexidade:** O(n · log M), onde M = max(pots); O(1) de espaço.
`,
  timeComplexity: 'O(n log M)',
  spaceComplexity: 'O(1)',
});
