import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 57,
  slug: 'o-produtor-misterioso',
  title: 'O Produtor Misterioso do Estúdio',
  level: 'love-yourself',
  difficulty: 'easy',
  primaryTopic: 'graphs',
  secondaryTopics: ['arrays'],
  mechanic: 'in-out-degree-celebrity',

  story: `
Corre um boato no prédio da gravadora: existe um **produtor lendário** que todos os músicos admiram, mas que
não segue o trabalho de ninguém (ele "só ouve o próprio coração"). O Jungkook, curioso, conseguiu a lista de quem
segue quem nas redes internas do estúdio.

Pela definição dos boatos, o produtor misterioso é alguém que **todos os outros seguem** e que **não segue
ninguém**. Pode ser que essa pessoa não exista — e o V acha que é o Suga, que sempre diz "não sigo ninguém".
`,

  statement: `
Existem \`n\` pessoas (\`0\` a \`n − 1\`) e uma lista \`follows\` de pares \`[a, b]\`, significando "a segue b"
(sem pares repetidos, ninguém segue a si mesmo).

Retorne o número da pessoa que **é seguida por todas as outras \`n − 1\`** e **não segue ninguém**. Se não existir,
retorne \`-1\`. (Se \`n = 1\`, a única pessoa é o produtor.)
`,

  inputDescription: '`n`: número de pessoas. `follows`: pares direcionados `[a, b]`.',
  outputDescription: 'O produtor misterioso, ou `-1`.',
  constraints: ['1 ≤ n ≤ 2 · 10⁴', '0 ≤ len(follows) ≤ 3 · 10⁴'],
  learningObjectives: [
    'Usar grau de entrada e grau de saída de vértices num grafo direcionado.',
    'Resolver em uma passada pelas arestas, sem montar matriz de adjacência.',
  ],

  examples: [
    { args: { n: 3, follows: [[0, 2], [1, 2]] }, output: 2, explanation: 'A pessoa 2 é seguida por 0 e 1 e não segue ninguém.' },
    { args: { n: 3, follows: [[0, 2], [1, 2], [2, 0]] }, output: -1, explanation: 'O 2 segue o 0 — não pode ser o produtor misterioso.' },
  ],

  hints: [
    'Para cada pessoa, conte quantos a seguem (grau de entrada) e quantos ela segue (grau de saída).',
    'O produtor tem grau de entrada `n − 1` e grau de saída `0`.',
    'Pode existir no máximo uma pessoa assim. Por quê? (Se houvesse duas, elas teriam que seguir uma à outra.)',
  ],

  signature: {
    functionName: 'mystery_producer',
    params: [
      { name: 'n', type: 'int' },
      { name: 'follows', type: 'list[list[int]]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Basta contar graus:

\`\`\`python
def mystery_producer(n, follows):
    indeg = [0] * n
    outdeg = [0] * n
    for a, b in follows:
        outdeg[a] += 1
        indeg[b] += 1
    for v in range(n):
        if indeg[v] == n - 1 and outdeg[v] == 0:
            return v
    return -1
\`\`\`

Um único "saldo" \`indeg − outdeg == n − 1\` também funciona, porque o saldo máximo possível é \`n − 1\` e só é
atingido com exatamente esses graus. Graus são a informação mais barata de um grafo — e muitas vezes bastam.

**Complexidade:** O(n + m) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(n)',
});
