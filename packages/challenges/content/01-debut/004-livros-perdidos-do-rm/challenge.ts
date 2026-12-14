import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 4,
  slug: 'livros-perdidos-do-rm',
  title: 'O Livro Perdido do RM',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'linear-search',
  secondaryTopics: ['math', 'arrays'],
  mechanic: 'missing-number-sum',

  story: `
RM tem uma estante que é praticamente um santuário: cada livro recebe um número de 1 a \`n\`, colado com etiqueta
roxa na lombada. Depois de uma noite de "clube do livro" no dormitório, alguém devolveu tudo fora de ordem —
e **um livro sumiu**. Jimin jura que só pegou emprestado "aquele de filosofia", Jin diz que usou um como apoio
para a panela de ramen, e o V está lendo alguma coisa no sofá com a capa virada para baixo.

RM não quer acusar ninguém sem provas. Ele só quer saber **qual número está faltando** para cobrar a pessoa certa
(com muita educação e uma citação de Hermann Hesse).
`,

  statement: `
Você recebe \`n\` e a lista \`shelf\` com os números dos livros que estão na estante, em qualquer ordem.
A estante deveria ter todos os números de \`1\` a \`n\`, mas **exatamente um** está faltando (então \`len(shelf) == n - 1\`
e não há repetições).

Retorne o número que falta.

> 💡 A soma \`1 + 2 + … + n\` é \`n * (n + 1) // 2\`. Pense no que a diferença entre a soma esperada e a soma da
> estante revela.
`,

  inputDescription: '`n`: total de livros da coleção. `shelf`: lista com `n − 1` números distintos entre 1 e `n`, em qualquer ordem.',
  outputDescription: 'O único número entre 1 e `n` que não aparece em `shelf`.',
  constraints: ['2 ≤ n ≤ 3 · 10⁴', '`len(shelf) == n − 1`', 'Os números de `shelf` são distintos e estão entre 1 e n.'],
  learningObjectives: [
    'Percorrer uma lista acumulando um valor (soma).',
    'Usar uma fórmula matemática para evitar uma busca O(n²).',
    'Comparar duas formas de resolver: conjunto de vistos × diferença de somas.',
  ],

  examples: [
    { args: { n: 5, shelf: [3, 1, 5, 2] }, output: 4, explanation: 'Deveriam estar os livros 1 a 5. Só o 4 não aparece — provavelmente está embaixo da panela do Jin.' },
    { args: { n: 2, shelf: [2] }, output: 1, explanation: 'Com só dois livros, se o 2 está na estante, o perdido é o 1.' },
    { args: { n: 4, shelf: [1, 2, 3] }, output: 4, explanation: 'O que falta pode ser o último número da coleção.' },
  ],

  hints: [
    'Uma ideia: para cada número de 1 a n, verificar se ele está na estante. Quanto isso custa se você usar `in` numa lista?',
    'Guarde os números da estante num `set` e procure o ausente — já fica O(n).',
    'Dá para fazer sem memória extra: some os números da estante e subtraia de `n * (n + 1) // 2`.',
  ],

  signature: {
    functionName: 'find_missing_book',
    params: [
      { name: 'n', type: 'int' },
      { name: 'shelf', type: 'list[int]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Se nenhum livro tivesse sumido, a soma dos números da estante seria \`1 + 2 + … + n = n(n + 1) / 2\`
(a fórmula que Gauss, segundo a lenda, descobriu na escola — RM aprovaria).

Como exatamente um número falta, a soma real é menor justamente pelo valor dele:

\`\`\`python
def find_missing_book(n, shelf):
    return n * (n + 1) // 2 - sum(shelf)
\`\`\`

Uma alternativa igualmente correta é colocar \`shelf\` num \`set\` e procurar o primeiro número de 1 a n ausente.
As duas são O(n) em tempo; a da soma usa O(1) de memória extra.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
