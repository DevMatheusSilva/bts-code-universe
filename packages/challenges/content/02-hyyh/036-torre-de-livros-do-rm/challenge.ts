import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 36,
  slug: 'torre-de-livros-do-rm',
  title: 'A Mudança Recursiva da Biblioteca do RM',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'recursion',
  secondaryTopics: ['simulation'],
  mechanic: 'tower-of-hanoi',

  story: `
O BTS vai mudar de dormitório e o RM exige que a **pilha de enciclopédias** dele seja transportada com cuidado.
São \`n\` volumes de tamanhos diferentes, empilhados do maior (embaixo) para o menor (em cima), na mesa 1. Eles
precisam chegar à mesa 3, na mesma ordem. Existe uma mesa 2 de apoio.

As regras do RM (que leu sobre um templo em Hanói): só se move **um livro por vez**, sempre o do **topo** de
alguma pilha, e **nunca** um livro maior pode ficar sobre um menor — "a lombada sofre". O Jungkook, encarregado
da mudança, quer a **lista exata de movimentos** antes de começar.
`,

  statement: `
Resolva a **Torre de Hanói** com \`n\` livros nas mesas \`1\`, \`2\` e \`3\`: todos começam na mesa 1 e devem ir para
a mesa 3.

Retorne a lista de movimentos \`[de, para]\` da solução com o **menor número de movimentos** (que é única).
Para \`n = 0\`, retorne a lista vazia.
`,

  inputDescription: '`n`: quantidade de livros.',
  outputDescription: 'A lista de movimentos `[origem, destino]` da solução mínima (2ⁿ − 1 movimentos).',
  constraints: ['0 ≤ n ≤ 12'],
  learningObjectives: [
    'Formular uma solução recursiva confiando na "chamada menor".',
    'Entender por que o número de movimentos é 2ⁿ − 1 (crescimento exponencial).',
  ],

  examples: [
    { args: { n: 1 }, output: [[1, 3]], explanation: 'Um livro vai direto para a mesa 3.' },
    { args: { n: 2 }, output: [[1, 2], [1, 3], [2, 3]], explanation: 'O pequeno vai para o apoio, o grande vai para a 3, e o pequeno volta por cima dele.' },
    { args: { n: 3 }, output: [[1, 3], [1, 2], [3, 2], [1, 3], [2, 1], [2, 3], [1, 3]], explanation: '7 movimentos: os 2 de cima vão para a mesa 2, o maior vai para a 3, e os 2 vão da mesa 2 para a 3.' },
  ],

  hints: [
    'Para mover o maior livro, todos os outros `n − 1` precisam estar fora do caminho — empilhados na mesa de apoio.',
    'Então: mova `n − 1` livros da origem para o apoio; mova o maior para o destino; mova os `n − 1` do apoio para o destino.',
    'Escreva `solve(k, origem, destino, apoio)` que faz exatamente isso, com caso base `k == 0` (não faz nada).',
  ],

  signature: {
    functionName: 'move_library',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'list[list[int]]',
  },

  solutionExplanation: `
A recursão brilha quando você **confia** que a chamada menor funciona:

\`\`\`python
def move_library(n):
    moves = []
    def solve(k, src, dst, aux):
        if k == 0:
            return
        solve(k - 1, src, aux, dst)   # tira os k-1 de cima do caminho
        moves.append([src, dst])      # move o maior
        solve(k - 1, aux, dst, src)   # traz os k-1 de volta por cima
    solve(n, 1, 3, 2)
    return moves
\`\`\`

O número de movimentos segue \`T(n) = 2·T(n−1) + 1\`, que dá \`2ⁿ − 1\`. Com 12 livros são 4 095 movimentos; com
64 (a lenda do templo), mais de 18 quintilhões — um lembrete do custo do crescimento exponencial.

**Complexidade:** O(2ⁿ) de tempo (o tamanho da resposta) e O(n) de profundidade de recursão.
`,
  timeComplexity: 'O(2ⁿ)',
  spaceComplexity: 'O(n) (além da resposta)',
});
