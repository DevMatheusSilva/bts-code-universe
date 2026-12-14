import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 58,
  slug: 'labirinto-do-mv',
  title: 'O Labirinto do Set de Gravação',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'grids',
  secondaryTopics: ['bfs'],
  mechanic: 'grid-bfs-shortest-path',

  story: `
Para o MV novo, a equipe construiu um **labirinto** de espelhos no estúdio: o V precisa atravessá-lo, partindo
da entrada \`S\` até a saída \`E\`, numa única tomada contínua. O diretor quer a tomada mais curta possível — cada
passo é para uma das quatro direções (cima, baixo, esquerda, direita), e paredes \`#\` não podem ser atravessadas.

O cinegrafista precisa saber o **número mínimo de passos** para calcular a duração da música de fundo. Se não
houver caminho, o cenário tem que ser refeito (resposta \`-1\`), e o Jin vai reclamar do orçamento.
`,

  statement: `
Você recebe \`grid\`, uma lista de strings de mesmo tamanho, com os caracteres:

- \`.\` chão livre; \`#\` parede;
- \`S\` posição inicial (exatamente uma); \`E\` saída (exatamente uma). Ambas são chão livre.

Retorne o menor número de passos (movimentos ortogonais entre células livres) de \`S\` até \`E\`, ou \`-1\`.
`,

  inputDescription: '`grid`: lista de linhas do labirinto.',
  outputDescription: 'O número mínimo de passos de `S` até `E`, ou `-1`.',
  constraints: ['1 ≤ linhas, colunas ≤ 150', 'Exatamente um `S` e um `E`.'],
  learningObjectives: [
    'Tratar uma grade como um grafo implícito (cada célula é um vértice com até 4 vizinhos).',
    'Aplicar BFS com vetores de direção e checagem de limites.',
  ],

  examples: [
    { args: { grid: ['S.#', '..#', '#.E'] }, output: 4, explanation: 'S (0,0) → (1,0) → (1,1) → (2,1) → E (2,2): 4 passos.' },
    { args: { grid: ['S#E'] }, output: -1, explanation: 'A parede bloqueia o único caminho.' },
  ],

  hints: [
    'Ache as coordenadas de `S` e `E` percorrendo a grade.',
    'Cada célula é um vértice; vizinhos são `(r±1, c)` e `(r, c±1)` dentro da grade e diferentes de `#`.',
    'Use BFS com uma matriz de distâncias (−1 = não visitado). A primeira vez que alcançar `E` é a resposta.',
  ],

  signature: {
    functionName: 'shortest_take',
    params: [{ name: 'grid', type: 'list[str]' }],
    returnType: 'int',
  },

  solutionExplanation: `
Grades são grafos **implícitos**: não precisamos montar uma lista de adjacência, só calcular os vizinhos na hora.

\`\`\`python
from collections import deque

def shortest_take(grid):
    R, C = len(grid), len(grid[0])
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "S": start = (r, c)
            if grid[r][c] == "E": end = (r, c)
    dist = [[-1] * C for _ in range(R)]
    dist[start[0]][start[1]] = 0
    q = deque([start])
    while q:
        r, c = q.popleft()
        if (r, c) == end:
            return dist[r][c]
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] != "#" and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return -1
\`\`\`

Os **vetores de direção** \`(dr, dc)\` evitam quatro blocos de \`if\` quase iguais — padrão que aparece em quase todo
problema de grade.

**Complexidade:** O(R · C) de tempo e espaço.
`,
  timeComplexity: 'O(R·C)',
  spaceComplexity: 'O(R·C)',
});
