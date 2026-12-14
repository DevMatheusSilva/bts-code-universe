import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 72,
  slug: 'batidas-do-agust-d',
  title: 'Os Loops de Batida do Agust D',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'backtracking',
  secondaryTopics: ['recursion', 'arrays'],
  mechanic: 'combination-sum-with-reuse',

  story: `
No modo Agust D, o Suga monta faixas encaixando **loops de batida** de durações fixas (em compassos). Ele tem uma
biblioteca de loops de tamanhos diferentes e pode usar **o mesmo loop quantas vezes quiser**. Para a introdução da
próxima faixa, ele precisa preencher **exatamente** \`target\` compassos.

Ele quer ver **todas as combinações** de loops que fecham a conta — a ordem dentro da combinação não importa
(\`2 + 3\` é o mesmo que \`3 + 2\`, ele organiza depois no software).
`,

  statement: `
Você recebe \`loops\`, uma lista de inteiros positivos **distintos**, e \`target\`. Retorne todas as combinações
(multiconjuntos) de elementos de \`loops\` — com repetição permitida — cuja soma é \`target\`.

Cada combinação deve aparecer **uma única vez**. A ordem das combinações e a ordem dos números dentro de cada
uma não importam.
`,

  inputDescription: '`loops`: durações distintas. `target`: total de compassos.',
  outputDescription: 'Lista de combinações (cada uma, uma lista de durações) que somam `target`.',
  constraints: ['1 ≤ len(loops) ≤ 12', '2 ≤ loops[i] ≤ 40', '1 ≤ target ≤ 40', 'No máximo 500 combinações nos testes.'],
  learningObjectives: [
    'Gerar combinações com backtracking (escolher, explorar, desfazer).',
    'Evitar duplicatas exigindo índices não decrescentes.',
    'Podar ramos que já passaram do alvo.',
  ],

  examples: [
    { args: { loops: [2, 3, 6, 7], target: 7 }, output: [[2, 2, 3], [7]], explanation: '2 + 2 + 3 = 7 e 7 = 7.' },
    { args: { loops: [2, 3, 5], target: 8 }, output: [[2, 2, 2, 2], [2, 3, 3], [3, 5]], explanation: 'Três jeitos de fechar 8 compassos.' },
    { args: { loops: [4], target: 3 }, output: [], explanation: 'Impossível.' },
  ],

  hints: [
    'Para não gerar `[2, 3]` e `[3, 2]`, só permita escolher loops com índice **maior ou igual** ao último escolhido.',
    'Função `explore(start, restante)`: para cada `i ≥ start`, se `loops[i] ≤ restante`, adicione-o ao caminho e chame `explore(i, restante − loops[i])` (o mesmo `i`, pois pode repetir).',
    'Quando `restante == 0`, salve uma cópia do caminho. Ordenar `loops` antes permite parar o laço assim que um loop não couber mais.',
  ],

  signature: {
    functionName: 'beat_combos',
    params: [
      { name: 'loops', type: 'list[int]' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'list[list[int]]',
    comparator: 'unordered_deep',
  },

  solutionExplanation: `
Backtracking com índice inicial para gerar cada multiconjunto uma vez:

\`\`\`python
def beat_combos(loops, target):
    loops = sorted(loops)
    out, path = [], []
    def explore(start, remaining):
        if remaining == 0:
            out.append(path[:])
            return
        for i in range(start, len(loops)):
            if loops[i] > remaining:
                break                    # ordenado: os próximos também não cabem
            path.append(loops[i])
            explore(i, remaining - loops[i])   # i, não i+1: pode repetir
            path.pop()
    explore(0, target)
    return out
\`\`\`

O \`start\` impõe uma **ordem canônica** (não decrescente) a cada combinação, então cada multiconjunto é gerado
exatamente uma vez. O \`break\` é uma **poda**: corta ramos inteiros que não têm como dar certo.

**Complexidade:** exponencial no pior caso (proporcional ao número de combinações e ao tamanho delas).
`,
  timeComplexity: 'O(número de combinações · target)',
  spaceComplexity: 'O(target)',
});
