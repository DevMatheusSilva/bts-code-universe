import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 59,
  slug: 'maior-ponte-da-turne',
  title: 'A Rota Mais Longa da Turnê',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'graphs',
  secondaryTopics: ['bfs', 'tree-traversal'],
  mechanic: 'tree-diameter',

  story: `
A turnê "Love Yourself" passou por \`n\` cidades ligadas por \`n − 1\` estradas, de forma que existe **exatamente
um caminho** entre quaisquer duas cidades (uma árvore!). O J-Hope quer gravar um vlog chamado "a viagem mais
longa": escolher duas cidades cujo caminho entre elas tenha o **maior número de estradas** possível.

O RM conhece um truque elegante: saia de qualquer cidade e vá até a mais distante; dali, a cidade mais distante
de novo dá o vlog perfeito. O J-Hope acha que é bom demais para ser verdade.
`,

  statement: `
Você recebe \`n\` e \`roads\`, uma lista de \`n − 1\` arestas não direcionadas formando uma **árvore** com os
vértices \`0\` a \`n − 1\`. Retorne o **diâmetro**: o maior número de arestas no caminho entre duas cidades.

Com \`n = 1\`, o diâmetro é \`0\`.
`,

  inputDescription: '`n`: número de cidades. `roads`: as `n − 1` estradas `[a, b]`.',
  outputDescription: 'O número de estradas no caminho mais longo.',
  constraints: ['1 ≤ n ≤ 1.5 · 10⁴', 'As estradas formam uma árvore.'],
  learningObjectives: [
    'Aplicar a técnica das duas BFS para o diâmetro de uma árvore.',
    'Entender por que o vértice mais distante de qualquer ponto é uma ponta do diâmetro.',
  ],

  examples: [
    { args: { n: 6, roads: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5]] }, output: 4, explanation: 'O caminho 2 → 1 → 3 → 4 → 5 tem 4 estradas.' },
    { args: { n: 2, roads: [[0, 1]] }, output: 1, explanation: 'Só uma estrada.' },
  ],

  hints: [
    'Testar todos os pares com BFS custa O(n²) — devagar demais para 15 000 cidades.',
    'Faça uma BFS a partir de qualquer cidade e pegue a mais distante, `u`. Ela é uma das pontas de algum caminho mais longo.',
    'Faça outra BFS a partir de `u`: a maior distância encontrada é o diâmetro.',
  ],

  signature: {
    functionName: 'longest_route',
    params: [
      { name: 'n', type: 'int' },
      { name: 'roads', type: 'list[list[int]]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Duas BFS bastam:

\`\`\`python
from collections import deque

def longest_route(n, roads):
    adj = [[] for _ in range(n)]
    for a, b in roads:
        adj[a].append(b); adj[b].append(a)
    def farthest(src):
        dist = [-1] * n
        dist[src] = 0
        q = deque([src]); last = src
        while q:
            u = q.popleft(); last = u
            for v in adj[u]:
                if dist[v] == -1:
                    dist[v] = dist[u] + 1; q.append(v)
        return last, dist[last]
    u, _ = farthest(0)
    _, d = farthest(u)
    return d
\`\`\`

Por que funciona? Numa árvore, o ponto mais distante de qualquer vértice é sempre uma **ponta** de algum diâmetro
(se não fosse, daria para montar um caminho ainda mais longo — contradição). Partindo dessa ponta, a mais distante
é a outra ponta. O último vértice tirado da fila da BFS é sempre um dos mais distantes.

**Complexidade:** O(n) de tempo e espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
