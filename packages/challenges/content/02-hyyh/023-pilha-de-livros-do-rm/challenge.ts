import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 23,
  slug: 'pilha-de-livros-do-rm',
  title: 'A Estante Sem Fim do RM',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'stacks',
  secondaryTopics: ['arrays'],
  mechanic: 'next-greater-distance',

  story: `
RM comprou uma estante comprida e colocou os livros em fila, um ao lado do outro, na ordem em que foi lendo. Ele
está obcecado com uma pergunta filosófica (claro): para cada livro, **quantos livros à direita** ele precisa
andar até encontrar um **mais grosso** que ele? É a "distância até o próximo desafio maior", segundo ele.

O V achou poético e quer transformar em letra de música. O Suga só quer que alguém calcule isso rápido, porque a
estante tem milhares de livros e o RM já está medindo um por um com régua.
`,

  statement: `
Você recebe \`thickness\`, a grossura de cada livro, da esquerda para a direita.

Para cada índice \`i\`, encontre o **menor** \`j > i\` tal que \`thickness[j] > thickness[i]\` e responda \`j - i\`.
Se não existir, responda \`0\`.

Retorne a lista de respostas (mesmo tamanho da entrada).
`,

  inputDescription: '`thickness`: lista de inteiros (grossura de cada livro, em milímetros).',
  outputDescription: 'Lista em que a posição `i` é a distância até o próximo livro estritamente mais grosso à direita, ou 0.',
  constraints: ['0 ≤ len(thickness) ≤ 3 · 10⁴', '1 ≤ thickness[i] ≤ 1000'],
  learningObjectives: [
    'Usar uma pilha monotônica para resolver "próximo maior" em O(n).',
    'Guardar índices (e não valores) na pilha para conseguir calcular distâncias.',
  ],

  examples: [
    { args: { thickness: [30, 25, 40, 35, 35, 50] }, output: [2, 1, 3, 2, 1, 0], explanation: 'Do 30, o próximo maior é o 40 (2 casas). Do 25, o 40 (1 casa). Do 40, o 50 (3 casas). O 50 não tem ninguém maior: 0.' },
    { args: { thickness: [50, 40, 30] }, output: [0, 0, 0], explanation: 'Em ordem decrescente, ninguém tem um livro maior à direita.' },
  ],

  hints: [
    'A solução direta, para cada livro, anda para a direita até achar um maior: O(n²) no pior caso.',
    'Percorra da esquerda para a direita mantendo uma **pilha de índices** de livros que ainda não encontraram um maior.',
    'Ao chegar no livro `j`, enquanto o topo da pilha for mais fino que ele, o topo acabou de encontrar a resposta (`j - topo`): desempilhe. Depois empilhe `j`.',
  ],

  signature: {
    functionName: 'distance_to_thicker',
    params: [{ name: 'thickness', type: 'list[int]' }],
    returnType: 'list[int]',
  },

  solutionExplanation: `
A pilha guarda os livros que ainda estão "esperando" por um mais grosso. Ela fica **monotônica** (as grossuras
não crescem do fundo para o topo), porque assim que chega alguém maior, todos os menores do topo são resolvidos:

\`\`\`python
def distance_to_thicker(thickness):
    answer = [0] * len(thickness)
    waiting = []                       # índices, grossuras não crescentes
    for j, t in enumerate(thickness):
        while waiting and thickness[waiting[-1]] < t:
            i = waiting.pop()
            answer[i] = j - i
        waiting.append(j)
    return answer
\`\`\`

Cada índice entra e sai da pilha **no máximo uma vez**, então o total de operações é O(n), mesmo com o \`while\`
dentro do \`for\`. Quem fica na pilha no fim nunca encontrou um maior: a resposta continua 0.

**Complexidade:** O(n) de tempo e O(n) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
