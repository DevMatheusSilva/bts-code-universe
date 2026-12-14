import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 8,
  slug: 'sete-integrantes-sete-lanches',
  title: 'Sete Integrantes, Sete Lanches',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'arrays',
  secondaryTopics: ['loops', 'math'],
  mechanic: 'round-robin-distribution',

  story: `
Depois de um ensaio de 9 horas, os sete invadem uma loja de conveniência. Para evitar briga (a última vez
envolveu o Jungkook e o último pacote de salgadinho), o RM criou uma regra: os lanches passam no caixa em fila,
e o **1º lanche vai para o RM, o 2º para o Jin, o 3º para o Suga**, depois J-Hope, Jimin, V e Jungkook — e aí
volta para o RM, e assim por diante, em rodízio.

Na hora de dividir a conta, cada um paga **os lanches que recebeu**. O Jin já fez as contas de cabeça três vezes
e chegou em três resultados diferentes. Ajude o caixa.
`,

  statement: `
Você recebe \`prices\`, os preços dos lanches **na ordem em que passaram no caixa**. Os lanches são distribuídos
em rodízio entre 7 pessoas, na ordem fixa: RM (0), Jin (1), Suga (2), J-Hope (3), Jimin (4), V (5), Jungkook (6).
O lanche de índice \`i\` vai para a pessoa \`i % 7\`.

Retorne uma lista com **exatamente 7** inteiros: o total que cada pessoa paga, na ordem acima.
Quem não recebeu nenhum lanche paga 0.
`,

  inputDescription: '`prices`: lista de inteiros (preço de cada lanche, em wons, na ordem do caixa).',
  outputDescription: 'Lista de 7 inteiros: o total de cada integrante, na ordem RM, Jin, Suga, J-Hope, Jimin, V, Jungkook.',
  constraints: ['0 ≤ len(prices) ≤ 3 · 10⁴', '1 ≤ prices[i] ≤ 10⁵'],
  learningObjectives: [
    'Usar o operador de resto (`%`) para distribuir itens em rodízio.',
    'Acumular valores em posições de uma lista de tamanho fixo.',
  ],

  examples: [
    {
      args: { prices: [1500, 2000, 1000, 3000, 1200, 800, 2500, 900] },
      output: [2400, 2000, 1000, 3000, 1200, 800, 2500],
      explanation: 'Os sete primeiros lanches vão um para cada integrante. O 8º (índice 7) volta para o RM: 1500 + 900 = 2400.',
    },
    { args: { prices: [700, 300] }, output: [700, 300, 0, 0, 0, 0, 0], explanation: 'Só RM e Jin compraram algo; os outros pagam 0.' },
    { args: { prices: [] }, output: [0, 0, 0, 0, 0, 0, 0], explanation: 'Ninguém comprou nada (alguém esqueceu a carteira).' },
  ],

  hints: [
    'Comece com uma lista de 7 zeros: `totals = [0] * 7`.',
    'O lanche de índice `i` pertence à pessoa `i % 7`. O que acontece com `i % 7` quando `i` passa de 6?',
    'Percorra `prices` com `enumerate` e some cada preço em `totals[i % 7]`.',
  ],

  signature: {
    functionName: 'split_snack_bill',
    params: [{ name: 'prices', type: 'list[int]' }],
    returnType: 'list[int]',
  },

  solutionExplanation: `
O operador \`%\` (resto da divisão) é a ferramenta clássica para **rodízio**: \`i % 7\` percorre 0, 1, …, 6 e
volta a 0, exatamente como a fila de integrantes.

\`\`\`python
def split_snack_bill(prices):
    totals = [0] * 7
    for i, price in enumerate(prices):
        totals[i % 7] += price
    return totals
\`\`\`

Uma lista de tamanho fixo funciona como um "placar" indexado por pessoa: acessar \`totals[k]\` é O(1).

**Complexidade:** O(n) de tempo e O(1) de espaço extra (a lista tem sempre 7 posições).
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
