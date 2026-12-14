import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 69,
  slug: 'salas-trancadas-do-museu',
  title: 'As Salas Trancadas da Exposição',
  level: 'love-yourself',
  difficulty: 'easy',
  primaryTopic: 'graphs',
  secondaryTopics: ['dfs', 'bfs'],
  mechanic: 'keys-and-rooms-reachability',

  story: `
O BTS montou uma **exposição interativa** com \`n\` salas temáticas — uma para cada era. Só a sala \`0\` ("2 Cool
4 Skool") está aberta; as outras estão trancadas. Dentro de cada sala há **chaves** que abrem outras salas
(a sala "Wings" guarda a chave de "Love Yourself", e assim por diante).

O V, testando a exposição antes da inauguração, quer saber se um visitante que começa na sala 0 consegue, pegando
todas as chaves que encontra, **entrar em todas as salas**. Se não, alguma era ficaria escondida — e isso é
inaceitável.
`,

  statement: `
Você recebe \`keys\`, uma lista de tamanho \`n\` em que \`keys[i]\` é a lista de salas cujas chaves estão dentro da
sala \`i\`. No início, só a sala \`0\` está aberta.

Retorne \`True\` se é possível visitar **todas** as salas, e \`False\` caso contrário.
`,

  inputDescription: '`keys`: para cada sala, a lista de chaves que ela contém.',
  outputDescription: '`True` se todas as salas podem ser visitadas.',
  constraints: ['1 ≤ n ≤ 2 · 10⁴', 'Total de chaves ≤ 3 · 10⁴', '0 ≤ keys[i][j] < n'],
  learningObjectives: [
    'Modelar um problema como alcançabilidade num grafo direcionado.',
    'Contar vértices alcançados com DFS/BFS a partir de uma origem.',
  ],

  examples: [
    { args: { keys: [[1], [2], [3], []] }, output: true, explanation: '0 abre 1, que abre 2, que abre 3.' },
    { args: { keys: [[1, 3], [3, 0, 1], [2], [0]] }, output: false, explanation: 'A única chave da sala 2 está dentro da própria sala 2.' },
  ],

  hints: [
    'Cada chave `j` dentro da sala `i` é uma aresta direcionada `i → j`.',
    'A pergunta é: todos os vértices são alcançáveis a partir do 0?',
    'Faça uma DFS/BFS a partir de 0 marcando as salas abertas e compare a contagem com `n`.',
  ],

  signature: {
    functionName: 'can_visit_all',
    params: [{ name: 'keys', type: 'list[list[int]]' }],
    returnType: 'bool',
  },

  solutionExplanation: `
O próprio \`keys\` já é uma lista de adjacência. Uma busca a partir da sala 0:

\`\`\`python
def can_visit_all(keys):
    opened = [False] * len(keys)
    opened[0] = True
    stack, count = [0], 1
    while stack:
        room = stack.pop()
        for k in keys[room]:
            if not opened[k]:
                opened[k] = True
                count += 1
                stack.append(k)
    return count == len(keys)
\`\`\`

Reconhecer que "chaves em salas" é um grafo é o passo mais importante — o algoritmo em si é a busca que você já
conhece.

**Complexidade:** O(n + total de chaves) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O(n + k)',
  spaceComplexity: 'O(n)',
});
