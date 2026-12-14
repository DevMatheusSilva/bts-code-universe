import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 52,
  slug: 'metro-de-seul',
  title: 'O Metrô de Seul até o Ensaio',
  level: 'love-yourself',
  difficulty: 'easy',
  primaryTopic: 'bfs',
  secondaryTopics: ['graphs'],
  mechanic: 'unweighted-shortest-path',

  story: `
O Jimin perdeu a van da gravadora e precisa chegar ao estúdio de ensaio **de metrô**, disfarçado de boné e
máscara. Cada trecho entre duas estações vizinhas leva praticamente o mesmo tempo, então o que importa é o
**número de trechos**. Quanto menos trechos, menos chance de alguém reconhecer aquele sorriso.

O J-Hope está no telefone tentando guiá-lo: qual é o **menor número de trechos** da estação \`start\` até a
estação \`goal\`? Se não houver caminho (linha em obras), o Jimin pega um táxi — e a resposta é \`-1\`.
`,

  statement: `
Existem \`n\` estações (\`0\` a \`n − 1\`) e uma lista \`tracks\` de trechos não direcionados \`[a, b]\`.

Retorne o **menor número de trechos** de \`start\` até \`goal\`, ou \`-1\` se não houver caminho. Se
\`start == goal\`, a resposta é \`0\`.
`,

  inputDescription: '`n`: número de estações. `tracks`: pares `[a, b]`. `start`, `goal`: estações de origem e destino.',
  outputDescription: 'A distância em trechos, ou `-1`.',
  constraints: ['1 ≤ n ≤ 2 · 10⁴', '0 ≤ len(tracks) ≤ 3 · 10⁴', '0 ≤ start, goal < n'],
  learningObjectives: [
    'Usar BFS para obter menores distâncias em grafos sem pesos.',
    'Entender por que a DFS não garante o menor caminho.',
  ],

  examples: [
    { args: { n: 6, tracks: [[0, 1], [1, 2], [2, 5], [0, 3], [3, 4], [4, 5]], start: 0, goal: 5 }, output: 3, explanation: 'Os dois caminhos (0-1-2-5 e 0-3-4-5) têm 3 trechos.' },
    { args: { n: 4, tracks: [[0, 1], [2, 3]], start: 0, goal: 3 }, output: -1, explanation: 'As estações 0 e 3 estão em linhas desconectadas: táxi!' },
  ],

  hints: [
    'A BFS visita os vértices em ondas: primeiro os de distância 1, depois os de distância 2, e assim por diante.',
    'Guarde `dist[v]` (−1 = não visitado). Ao tirar `u` da fila, para cada vizinho não visitado faça `dist[v] = dist[u] + 1` e coloque-o na fila.',
    'Você pode parar assim que `goal` for alcançado.',
  ],

  signature: {
    functionName: 'fewest_hops',
    params: [
      { name: 'n', type: 'int' },
      { name: 'tracks', type: 'list[list[int]]' },
      { name: 'start', type: 'int' },
      { name: 'goal', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
A BFS explora em camadas de distância crescente, então a **primeira vez** que alcança um vértice é pelo caminho mais
curto:

\`\`\`python
from collections import deque

def fewest_hops(n, tracks, start, goal):
    adj = [[] for _ in range(n)]
    for a, b in tracks:
        adj[a].append(b); adj[b].append(a)
    dist = [-1] * n
    dist[start] = 0
    q = deque([start])
    while q:
        u = q.popleft()
        if u == goal:
            return dist[u]
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return -1
\`\`\`

A DFS pode chegar ao destino por um caminho longo primeiro; ela não tem a propriedade das "ondas". Quando os
trechos têm **tempos diferentes**, a BFS não basta — é aí que entra Dijkstra, no Nível 4.

**Complexidade:** O(n + m) de tempo e espaço.
`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(n + m)',
});
