import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 30,
  slug: 'buscador-da-biblioteca-do-rm',
  title: 'O Buscador da Biblioteca do RM',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'binary-search',
  secondaryTopics: ['arrays'],
  mechanic: 'first-last-occurrence',

  story: `
A biblioteca do RM ficou tão grande que ele montou um **sistema de busca** próprio. Os livros estão numa
prateleira infinita, ordenados pelo **ano de publicação**. Muitos livros têm o mesmo ano — ele tem dezenas de
1922, o "ano mágico" de Hesse e Fitzgerald.

O Jimin quer emprestar todos os livros de um ano específico para um projeto de arte, e pediu ao RM o **intervalo
de prateleira** onde eles estão: a primeira e a última posição com aquele ano. O RM poderia andar livro por livro,
mas ele tem 30 mil livros e um compromisso em 10 minutos. Busca binária, por favor.
`,

  statement: `
Você recebe \`years\`, uma lista **ordenada em ordem crescente** (com repetições), e \`target\`.

Retorne \`[primeira, ultima]\`: o menor e o maior índice em que \`years\` vale \`target\`. Se \`target\` não
aparecer, retorne \`[-1, -1]\`. Use O(log n) comparações.
`,

  inputDescription: '`years`: lista crescente (não estritamente) de anos. `target`: o ano procurado.',
  outputDescription: '`[primeira, ultima]` com os índices extremos de `target`, ou `[-1, -1]`.',
  constraints: ['0 ≤ len(years) ≤ 3 · 10⁴', '1500 ≤ years[i], target ≤ 2100'],
  learningObjectives: [
    'Escrever duas buscas binárias: a de "primeira posição ≥ x" e a de "primeira posição > x".',
    'Entender a função `bisect_left`/`bisect_right` e seus limites.',
  ],

  examples: [
    { args: { years: [1899, 1922, 1922, 1922, 1943, 2001], target: 1922 }, output: [1, 3], explanation: 'Os livros de 1922 estão nas posições 1, 2 e 3.' },
    { args: { years: [1899, 1922, 1943], target: 1930 }, output: [-1, -1], explanation: 'Nenhum livro de 1930.' },
    { args: { years: [2001], target: 2001 }, output: [0, 0], explanation: 'Um único livro, que é o procurado.' },
  ],

  hints: [
    'Uma busca binária comum para ao achar **qualquer** ocorrência. Você precisa das extremas.',
    'Escreva `lower(x)`: o primeiro índice com `years[i] >= x`. A primeira ocorrência é `lower(target)`.',
    'A última ocorrência é `lower(target + 1) - 1`. Se `lower(target)` passar do fim ou não for `target`, a resposta é `[-1, -1]`.',
  ],

  signature: {
    functionName: 'shelf_range',
    params: [
      { name: 'years', type: 'list[int]' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'list[int]',
  },

  solutionExplanation: `
A busca binária mais útil não é "achar x", e sim "achar a **fronteira**": o primeiro índice cujo valor é \`≥ x\`.

\`\`\`python
def shelf_range(years, target):
    def lower(x):
        lo, hi = 0, len(years)
        while lo < hi:
            mid = (lo + hi) // 2
            if years[mid] < x:
                lo = mid + 1
            else:
                hi = mid
        return lo
    first = lower(target)
    if first == len(years) or years[first] != target:
        return [-1, -1]
    return [first, lower(target + 1) - 1]
\`\`\`

Como os anos são inteiros, "primeiro > target" é "primeiro ≥ target + 1". O módulo \`bisect\` do Python faz
exatamente isso com \`bisect_left\` e \`bisect_right\`.

**Complexidade:** O(log n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(log n)',
  spaceComplexity: 'O(1)',
});
