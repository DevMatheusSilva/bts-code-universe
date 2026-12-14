import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 49,
  slug: 'grupos-de-fas',
  title: 'As Fanbases Conectadas',
  level: 'love-yourself',
  difficulty: 'easy',
  primaryTopic: 'graphs',
  secondaryTopics: ['dfs', 'bfs'],
  mechanic: 'count-components',

  story: `
Antes da turnê "Love Yourself", a equipe de marketing mapeou as **fanbases** de ARMY pelo mundo. Algumas fanbases
colaboram entre si (fazem projetos juntas, dividem tradução de legendas); se A colabora com B e B colabora com C,
então A, B e C fazem parte da **mesma rede**, mesmo que A e C nunca tenham conversado.

O RM quer enviar uma carta de agradecimento para **cada rede** independente — uma carta por grupo conectado. Quantas
cartas ele precisa escrever?
`,

  statement: `
Existem \`n\` fanbases, numeradas de \`0\` a \`n − 1\`, e uma lista \`links\` de colaborações \`[a, b]\` (em ambos os
sentidos). Retorne o número de **componentes conexos**: grupos de fanbases ligadas direta ou indiretamente.

Uma fanbase sem colaborações forma um grupo sozinha.
`,

  inputDescription: '`n`: número de fanbases. `links`: lista de pares `[a, b]` (não direcionados, sem repetição).',
  outputDescription: 'Quantos grupos conectados existem.',
  constraints: ['1 ≤ n ≤ 2 · 10⁴', '0 ≤ len(links) ≤ 3 · 10⁴', '0 ≤ a, b < n, a ≠ b'],
  learningObjectives: [
    'Montar uma lista de adjacência a partir de uma lista de arestas.',
    'Explorar um componente inteiro com DFS ou BFS e contar quantas explorações foram iniciadas.',
  ],

  examples: [
    { args: { n: 5, links: [[0, 1], [1, 2], [3, 4]] }, output: 2, explanation: 'Grupos {0, 1, 2} e {3, 4}.' },
    { args: { n: 4, links: [] }, output: 4, explanation: 'Sem colaborações, cada fanbase é um grupo.' },
  ],

  hints: [
    'Construa `adj = [[] for _ in range(n)]` e, para cada `[a, b]`, adicione `b` em `adj[a]` e `a` em `adj[b]`.',
    'Percorra as fanbases. Ao achar uma ainda não visitada, comece uma exploração a partir dela e marque tudo que alcançar.',
    'O número de explorações iniciadas é a resposta. Prefira uma pilha/fila explícita à recursão: um grupo pode ter 20 000 fanbases.',
  ],

  signature: {
    functionName: 'thank_you_letters',
    params: [
      { name: 'n', type: 'int' },
      { name: 'links', type: 'list[list[int]]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Cada exploração a partir de um vértice não visitado "pinta" exatamente um componente:

\`\`\`python
def thank_you_letters(n, links):
    adj = [[] for _ in range(n)]
    for a, b in links:
        adj[a].append(b)
        adj[b].append(a)
    seen = [False] * n
    groups = 0
    for s in range(n):
        if seen[s]:
            continue
        groups += 1
        seen[s] = True
        stack = [s]
        while stack:
            u = stack.pop()
            for v in adj[u]:
                if not seen[v]:
                    seen[v] = True
                    stack.append(v)
    return groups
\`\`\`

A **lista de adjacência** é a representação padrão de grafos esparsos: ocupa O(n + m) e permite visitar os
vizinhos de um vértice diretamente.

**Complexidade:** O(n + m) de tempo e espaço.
`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(n + m)',
});
