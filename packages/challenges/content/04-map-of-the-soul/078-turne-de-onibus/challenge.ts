import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 78,
  slug: 'turne-de-onibus',
  title: 'O Ônibus da Turnê Circular',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'greedy',
  secondaryTopics: ['arrays', 'prefix-sums'],
  mechanic: 'gas-station-circuit',

  story: `
Para uma turnê especial pelas cidades da Coreia, o BTS vai num ônibus que percorre um **circuito**: da cidade \`i\`
para a cidade \`i + 1\`, e da última de volta à primeira. Em cada cidade, os fãs doam \`fuel[i]\` litros de
combustível (uma ideia que, segundo o Jin, ainda vai virar tendência). O trecho da cidade \`i\` até a próxima gasta
\`cost[i]\` litros.

O ônibus começa com o tanque **vazio**. O RM precisa escolher **em qual cidade começar** para conseguir dar a volta
completa sem o tanque ficar negativo em nenhum momento. Se nenhuma serve, a turnê vai de trem.
`,

  statement: `
Você recebe \`fuel\` e \`cost\`, de tamanho \`n\`. Começando na cidade \`s\` com tanque vazio, em cada cidade \`i\` você
recebe \`fuel[i]\` e gasta \`cost[i]\` para ir à cidade \`(i + 1) % n\`. O tanque nunca pode ficar negativo.

Retorne o **menor** índice \`s\` a partir do qual é possível completar a volta, ou \`-1\` se nenhum servir.
`,

  inputDescription: '`fuel`: litros recebidos em cada cidade. `cost`: litros gastos no trecho seguinte.',
  outputDescription: 'A cidade de partida, ou `-1`.',
  constraints: ['1 ≤ n ≤ 3 · 10⁴', '0 ≤ fuel[i], cost[i] ≤ 10⁴'],
  learningObjectives: [
    'Perceber que, se o total de combustível ≥ total de custo, existe uma partida válida.',
    'Descartar de uma vez todas as partidas que falham antes de um ponto (argumento guloso).',
  ],

  examples: [
    { args: { fuel: [1, 2, 3, 4, 5], cost: [3, 4, 5, 1, 2] }, output: 3, explanation: 'Começando na cidade 3: tanque 4−1=3, +5−2=6, +1−3=4, +2−4=2, +3−5=0. Dá a volta!' },
    { args: { fuel: [2, 3, 4], cost: [3, 4, 3] }, output: -1, explanation: 'O total de combustível (9) é menor que o total de custo (10).' },
  ],

  hints: [
    'Testar cada partida simulando a volta inteira é O(n²).',
    'Se o total de `fuel` for menor que o total de `cost`, a resposta é −1. Senão, sempre existe uma partida válida.',
    'Simule a partir de 0. Se o tanque ficar negativo depois da cidade `i`, **nenhuma** partida entre o início atual e `i` funciona: recomece em `i + 1` com tanque vazio.',
  ],

  signature: {
    functionName: 'tour_start',
    params: [
      { name: 'fuel', type: 'list[int]' },
      { name: 'cost', type: 'list[int]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Duas observações levam a uma passada única:

1. Se \`sum(fuel) < sum(cost)\`, é impossível.
2. Se, partindo de \`s\`, o tanque fica negativo ao sair de \`i\`, qualquer partida entre \`s\` e \`i\` também falha —
   ela chegaria em \`i\` com **menos** combustível (perderia o saldo positivo acumulado antes).

\`\`\`python
def tour_start(fuel, cost):
    if sum(fuel) < sum(cost):
        return -1
    start, tank = 0, 0
    for i in range(len(fuel)):
        tank += fuel[i] - cost[i]
        if tank < 0:
            start, tank = i + 1, 0
    return start
\`\`\`

Esse \`start\` é o **menor** índice válido: todo índice anterior foi descartado por um fracasso real.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
