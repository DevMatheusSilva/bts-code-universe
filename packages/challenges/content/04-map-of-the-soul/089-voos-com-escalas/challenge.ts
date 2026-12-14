import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 89,
  slug: 'voos-com-escalas',
  title: 'Os Voos com Escalas do Staff',
  level: 'map-of-the-soul',
  difficulty: 'hard',
  primaryTopic: 'shortest-paths',
  secondaryTopics: ['graphs', 'dynamic-programming'],
  mechanic: 'cheapest-path-within-k-stops',

  story: `
A equipe técnica da turnê precisa voar de \`src\` até \`dst\` para montar o palco antes dos integrantes. O orçamento
é curto, então o produtor quer a passagem **mais barata** — mas o diretor técnico avisou: com mais de \`k\`
**escalas**, os equipamentos frágeis (e o humor do Suga) não sobrevivem.

Há voos diretos entre várias cidades, cada um com seu preço. O caminho mais barato pode ter escalas demais; o
caminho com menos escalas pode ser caro demais. Qual é o menor preço com **no máximo \`k\` escalas**?
`,

  statement: `
Existem \`n\` cidades e uma lista \`flights\` de voos **direcionados** \`[a, b, price]\`. Retorne o menor preço total de
\`src\` até \`dst\` usando **no máximo \`k\` escalas** (ou seja, no máximo \`k + 1\` voos), ou \`-1\` se não for possível.
`,

  inputDescription: '`n`: cidades. `flights`: voos `[a, b, price]`. `src`, `dst`: origem e destino. `k`: máximo de escalas.',
  outputDescription: 'O menor preço com no máximo `k` escalas, ou `-1`.',
  constraints: ['2 ≤ n ≤ 300', '0 ≤ len(flights) ≤ 5000', '1 ≤ price ≤ 10⁴', '0 ≤ k < n', '`src != dst`'],
  learningObjectives: [
    'Perceber que Dijkstra simples falha quando há um limite no número de arestas.',
    'Aplicar Bellman-Ford limitado: `k + 1` rodadas de relaxação, usando uma cópia das distâncias.',
  ],

  examples: [
    { args: { n: 4, flights: [[0, 1, 100], [1, 2, 100], [2, 3, 100], [0, 2, 500]], src: 0, dst: 3, k: 1 }, output: 600, explanation: 'O mais barato (0→1→2→3, 300) tem 2 escalas. Com no máximo 1: 0→2→3 custa 600.' },
    { args: { n: 3, flights: [[0, 1, 100], [1, 2, 100], [0, 2, 500]], src: 0, dst: 2, k: 0 }, output: 500, explanation: 'Sem escalas, só o voo direto.' },
  ],

  hints: [
    'Dijkstra sozinho escolhe o mais barato, ignorando o número de escalas — e pode descartar um caminho mais caro com menos escalas que seria o único válido.',
    'Seja `dist_i[v]` o menor preço até `v` usando no máximo `i` voos. Então `dist_{i+1}[b] = min(dist_i[b], dist_i[a] + price)` para cada voo.',
    'Faça `k + 1` rodadas. Em cada uma, relaxe todos os voos lendo da cópia **anterior** (senão um voo usaria outro da mesma rodada e contaria escalas errado).',
  ],

  signature: {
    functionName: 'cheapest_with_stops',
    params: [
      { name: 'n', type: 'int' },
      { name: 'flights', type: 'list[list[int]]' },
      { name: 'src', type: 'int' },
      { name: 'dst', type: 'int' },
      { name: 'k', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Bellman-Ford tem uma propriedade especial: depois de \`i\` rodadas, ele conhece os menores caminhos com até \`i\`
arestas — exatamente o que precisamos, se não deixarmos rodadas "vazarem" umas nas outras.

\`\`\`python
def cheapest_with_stops(n, flights, src, dst, k):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        nxt = dist[:]                     # leitura da rodada anterior
        for a, b, p in flights:
            if dist[a] + p < nxt[b]:
                nxt[b] = dist[a] + p
        dist = nxt
    return dist[dst] if dist[dst] != INF else -1
\`\`\`

A cópia \`dist[:]\` é o detalhe crucial: sem ela, uma rodada poderia encadear vários voos e o limite de escalas
seria violado.

**Complexidade:** O(k · m) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O(k·m)',
  spaceComplexity: 'O(n)',
});
