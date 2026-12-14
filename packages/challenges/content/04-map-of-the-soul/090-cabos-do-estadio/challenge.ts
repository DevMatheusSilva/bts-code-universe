import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 90,
  slug: 'cabos-do-estadio',
  title: 'A Rede de Cabos do Estádio',
  level: 'map-of-the-soul',
  difficulty: 'hard',
  primaryTopic: 'union-find',
  secondaryTopics: ['greedy', 'graphs', 'sorting'],
  mechanic: 'kruskal-minimum-spanning-tree',

  story: `
Para o show "Map of the Soul ON:E", a equipe precisa ligar \`n\` torres de som e luz do estádio numa **única rede**
de cabos. Há uma lista de ligações possíveis entre pares de torres, cada uma com um **custo** (metros de cabo,
mão de obra, autorização da prefeitura…). Não é preciso ligar cada par diretamente — basta que todas as torres
estejam conectadas, direta ou indiretamente.

O Suga, responsável pelo orçamento técnico, quer o **menor custo total** possível. Se não houver como conectar
todas as torres com as ligações disponíveis, a resposta é \`-1\` e o show vai ser acústico.
`,

  statement: `
Existem \`n\` torres (\`0\` a \`n − 1\`) e uma lista \`links\` de ligações não direcionadas \`[a, b, cost]\`. Retorne o
custo da **árvore geradora mínima**: o menor custo total de um subconjunto de ligações que conecta todas as
torres. Se for impossível conectar todas, retorne \`-1\`. Com \`n = 1\`, o custo é \`0\`.
`,

  inputDescription: '`n`: número de torres. `links`: ligações `[a, b, cost]`.',
  outputDescription: 'O custo mínimo para conectar todas as torres, ou `-1`.',
  constraints: ['1 ≤ n ≤ 10⁴', '0 ≤ len(links) ≤ 3 · 10⁴', '0 ≤ cost ≤ 10⁵'],
  learningObjectives: [
    'Implementar o algoritmo de Kruskal: ordenar arestas e aceitar as que não formam ciclo.',
    'Implementar **union-find** com compressão de caminho e união por tamanho.',
  ],

  examples: [
    { args: { n: 4, links: [[0, 1, 1], [1, 2, 4], [0, 2, 3], [2, 3, 2], [1, 3, 5]] }, output: 6, explanation: 'Escolhe 0-1 (1), 2-3 (2) e 0-2 (3). As outras formariam ciclos.' },
    { args: { n: 3, links: [[0, 1, 7]] }, output: -1, explanation: 'A torre 2 não tem nenhuma ligação possível.' },
  ],

  hints: [
    'Ordene as ligações pelo custo e considere as mais baratas primeiro.',
    'Aceite uma ligação só se ela unir dois **grupos diferentes** de torres; senão ela formaria um ciclo inútil.',
    'Um union-find responde "estão no mesmo grupo?" e "junte os grupos" quase em O(1). No fim, verifique se foram aceitas `n − 1` ligações.',
  ],

  signature: {
    functionName: 'cable_budget',
    params: [
      { name: 'n', type: 'int' },
      { name: 'links', type: 'list[list[int]]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Kruskal é guloso — e correto: a ligação mais barata que une dois grupos diferentes sempre pertence a alguma árvore
geradora mínima (propriedade do corte).

\`\`\`python
def cable_budget(n, links):
    parent = list(range(n))
    size = [1] * n
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]    # compressão de caminho
            x = parent[x]
        return x
    total = used = 0
    for a, b, cost in sorted(links, key=lambda e: e[2]):
        ra, rb = find(a), find(b)
        if ra == rb:
            continue                          # formaria ciclo
        if size[ra] < size[rb]:
            ra, rb = rb, ra
        parent[rb] = ra                       # união por tamanho
        size[ra] += size[rb]
        total += cost
        used += 1
    return total if used == n - 1 else -1
\`\`\`

Com compressão de caminho e união por tamanho, cada operação do union-find custa praticamente O(1) (inversa de
Ackermann). O gargalo é a ordenação.

**Complexidade:** O(m log m) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O(m log m)',
  spaceComplexity: 'O(n)',
});
