import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 81,
  slug: 'rota-mais-rapida-ao-estadio',
  title: 'A Rota Mais Rápida até o Estádio',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'shortest-paths',
  secondaryTopics: ['graphs', 'heaps'],
  mechanic: 'dijkstra-point-to-point',

  story: `
Dia de show no Estádio Olímpico e o trânsito de Seul está caótico. O motorista da van tem um mapa com \`n\`
cruzamentos e as ruas entre eles, cada uma com um **tempo estimado** em minutos (algumas ruas são de mão única).
O BTS sai do cruzamento \`src\` (o dormitório) e precisa chegar a \`dst\` (o estádio) o mais rápido possível.

O RM lembrou que, ao contrário do metrô do Jimin (Desafio 52), aqui os trechos têm **tempos diferentes**: o caminho
com menos ruas pode não ser o mais rápido. Hora de usar o algoritmo de Dijkstra.
`,

  statement: `
Existem \`n\` cruzamentos (\`0\` a \`n − 1\`) e uma lista \`roads\` de ruas **direcionadas** \`[a, b, t]\`: ir de \`a\`
para \`b\` leva \`t\` minutos (\`t ≥ 0\`).

Retorne o **menor tempo total** de \`src\` até \`dst\`, ou \`-1\` se não houver caminho.
`,

  inputDescription: '`n`: cruzamentos. `roads`: ruas `[a, b, t]`. `src`, `dst`: origem e destino.',
  outputDescription: 'O menor tempo de `src` até `dst`, ou `-1`.',
  constraints: ['1 ≤ n ≤ 10⁴', '0 ≤ len(roads) ≤ 3 · 10⁴', '0 ≤ t ≤ 10⁴'],
  learningObjectives: [
    'Implementar Dijkstra com um heap de prioridade (`heapq`).',
    'Ignorar entradas desatualizadas do heap ("lazy deletion").',
    'Entender por que Dijkstra exige pesos não negativos.',
  ],

  examples: [
    { args: { n: 4, roads: [[0, 1, 5], [0, 2, 1], [2, 1, 1], [1, 3, 1], [2, 3, 10]], src: 0, dst: 3 }, output: 3, explanation: '0 → 2 → 1 → 3 leva 1 + 1 + 1 = 3 minutos, melhor que 0 → 1 → 3 (6) ou 0 → 2 → 3 (11).' },
    { args: { n: 2, roads: [[1, 0, 4]], src: 0, dst: 1 }, output: -1, explanation: 'A única rua é de mão única no sentido contrário.' },
  ],

  hints: [
    'BFS não serve: ela minimiza o número de ruas, não o tempo.',
    'Dijkstra: mantenha `dist[v]` e um heap com `(dist, vértice)`. Sempre expanda o vértice de menor distância ainda não finalizado.',
    'Ao tirar `(d, u)` do heap, se `d > dist[u]` a entrada está velha — pule. Senão, relaxe cada rua `u → v`: se `d + t < dist[v]`, atualize e empilhe.',
  ],

  signature: {
    functionName: 'fastest_route',
    params: [
      { name: 'n', type: 'int' },
      { name: 'roads', type: 'list[list[int]]' },
      { name: 'src', type: 'int' },
      { name: 'dst', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Dijkstra é uma "BFS com prioridade": em vez de expandir por número de passos, expande sempre o vértice mais
próximo ainda não finalizado.

\`\`\`python
import heapq

def fastest_route(n, roads, src, dst):
    adj = [[] for _ in range(n)]
    for a, b, t in roads:
        adj[a].append((b, t))
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue                 # entrada antiga
        if u == dst:
            return d
        for v, t in adj[u]:
            if d + t < dist[v]:
                dist[v] = d + t
                heapq.heappush(heap, (dist[v], v))
    return -1
\`\`\`

Quando um vértice sai do heap pela primeira vez com sua distância atual, ela é definitiva — **porque** nenhum
peso é negativo (nenhum caminho futuro pode ficar mais curto). Com pesos negativos, seria preciso Bellman-Ford.

**Complexidade:** O((n + m) log n) de tempo, O(n + m) de espaço.
`,
  timeComplexity: 'O((n + m) log n)',
  spaceComplexity: 'O(n + m)',
});
