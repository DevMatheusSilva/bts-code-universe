import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 45,
  slug: 'consultas-da-biblioteca-do-rm',
  title: 'As Consultas Noturnas do RM',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'binary-search',
  secondaryTopics: ['sorting'],
  mechanic: 'range-count-queries-bisect',

  story: `
Depois de organizar a biblioteca, o RM virou o bibliotecário oficial do BTS. Toda noite os integrantes mandam
perguntas no grupo: "quantos livros você tem com entre 200 e 350 páginas?" (o Jimin, procurando algo para o voo),
"e entre 50 e 120?" (o Jungkook, que quer terminar rápido), "e acima de 900?" (ninguém, mas o RM responde mesmo
assim).

São **muitas** perguntas sobre **muitos** livros. Contar livro por livro em cada pergunta faria o RM perder o
sono. Mas se ele **ordenar** os livros por número de páginas uma vez só, cada pergunta vira duas buscas binárias.
`,

  statement: `
Você recebe \`pages\` (número de páginas de cada livro, sem ordem) e \`queries\`, uma lista de pares \`[lo, hi]\`.
Para cada consulta, conte quantos livros têm número de páginas **entre \`lo\` e \`hi\`, inclusive**.

Retorne a lista de respostas, na ordem das consultas.
`,

  inputDescription: '`pages`: páginas de cada livro. `queries`: pares `[lo, hi]` com `lo ≤ hi`.',
  outputDescription: 'Para cada consulta, quantos livros têm páginas em `[lo, hi]`.',
  constraints: ['0 ≤ len(pages) ≤ 2 · 10⁴', '1 ≤ len(queries) ≤ 10⁴', '1 ≤ pages[i], lo, hi ≤ 10⁵'],
  learningObjectives: [
    'Pré-processar (ordenar) uma vez para responder muitas consultas rapidamente.',
    'Contar elementos num intervalo com duas buscas de fronteira (`bisect_left` e `bisect_right`).',
  ],

  examples: [
    { args: { pages: [320, 150, 480, 210, 150, 900], queries: [[150, 300], [1000, 2000], [150, 150]] }, output: [3, 0, 2], explanation: 'Entre 150 e 300: 150, 150 e 210. Acima de 1000: nenhum. Exatamente 150: dois livros.' },
    { args: { pages: [], queries: [[1, 100]] }, output: [0], explanation: 'Sem livros, toda resposta é 0.' },
  ],

  hints: [
    'Contar em cada consulta custa O(n · q) = 2 · 10⁸ no pior caso. Pré-processe!',
    'Com os livros ordenados, os que estão em `[lo, hi]` formam um **bloco contínuo**.',
    'O bloco começa no primeiro índice com valor `≥ lo` e termina antes do primeiro índice com valor `> hi`. `bisect_left(s, lo)` e `bisect_right(s, hi)` dão essas posições.',
  ],

  signature: {
    functionName: 'count_in_ranges',
    params: [
      { name: 'pages', type: 'list[int]' },
      { name: 'queries', type: 'list[list[int]]' },
    ],
    returnType: 'list[int]',
  },

  solutionExplanation: `
Ordenar custa O(n log n) uma vez; depois cada consulta custa O(log n):

\`\`\`python
from bisect import bisect_left, bisect_right

def count_in_ranges(pages, queries):
    s = sorted(pages)
    return [bisect_right(s, hi) - bisect_left(s, lo) for lo, hi in queries]
\`\`\`

\`bisect_left(s, lo)\` é quantos livros têm menos de \`lo\` páginas; \`bisect_right(s, hi)\` é quantos têm no máximo
\`hi\`. A diferença é exatamente o bloco pedido. Esse é o padrão **pré-processar + consultar**: vale a pena gastar
um pouco mais no início quando vêm muitas perguntas depois.

**Complexidade:** O((n + q) log n) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O((n + q) log n)',
  spaceComplexity: 'O(n)',
});
