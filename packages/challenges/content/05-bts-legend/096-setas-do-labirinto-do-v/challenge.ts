import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 96,
  slug: 'setas-do-labirinto-do-v',
  title: 'As Setas Giratórias do Cenário do V',
  level: 'bts-legend',
  difficulty: 'hard',
  primaryTopic: 'graph-optimization',
  secondaryTopics: ['grids', 'bfs', 'shortest-paths'],
  mechanic: 'zero-one-bfs-arrows',

  story: `
O cenário do MV solo do V é um piso de LED em grade, e cada placa mostra uma **seta** (\`>\`, \`<\`, \`^\`, \`v\`). O V
começa no canto superior esquerdo e, quando pisa numa placa, segue a seta **de graça** — a coreografia é toda
baseada nisso. Mas ele pode **girar** qualquer placa para outra direção antes de segui-la, ao custo de **1 giro**
(o contrarregra precisa correr até lá).

O diretor quer que o V chegue ao canto inferior direito com o **menor número de giros** possível. O V só pediu
que o take fique bonito.
`,

  statement: `
Você recebe \`board\`, uma lista de strings com os caracteres \`>\` \`<\` \`^\` \`v\`. Estando na célula \`(r, c)\`,
mover-se para a vizinha na direção da seta custa \`0\`; mover-se para qualquer outra vizinha ortogonal custa \`1\`.
Movimentos para fora da grade não são permitidos.

Retorne o **menor custo** para ir de \`(0, 0)\` até \`(R − 1, C − 1)\`.
`,

  inputDescription: '`board`: grade de setas.',
  outputDescription: 'O menor número de giros necessários.',
  constraints: ['1 ≤ linhas, colunas ≤ 120'],
  learningObjectives: [
    'Reconhecer um grafo com pesos **0 e 1**.',
    'Aplicar a **0-1 BFS** com `deque`: arestas de custo 0 vão para a frente da fila; de custo 1, para o fim.',
  ],

  examples: [
    { args: { board: ['>>v', 'v<v', '>>>'] }, output: 0, explanation: 'Seguindo as setas: → → ↓ ↓ chega ao canto sem giros.' },
    { args: { board: ['<<', '<<'] }, output: 2, explanation: 'Todas as setas apontam para a esquerda: são necessários dois giros (um para descer, outro para ir à direita).' },
  ],

  hints: [
    'Cada célula é um vértice; cada movimento é uma aresta de peso 0 (segue a seta) ou 1 (gira).',
    'Dijkstra funciona, mas com pesos só 0 e 1 existe algo mais simples: a **0-1 BFS**.',
    'Use uma `deque`. Ao relaxar uma aresta de custo 0, coloque o vizinho com `appendleft`; de custo 1, com `append`. A fila fica sempre ordenada por distância.',
  ],

  signature: {
    functionName: 'min_rotations',
    params: [{ name: 'board', type: 'list[str]' }],
    returnType: 'int',
  },

  solutionExplanation: `
A 0-1 BFS é um Dijkstra sem heap: como só há dois pesos, basta pôr os vizinhos "de graça" na frente da fila.

\`\`\`python
from collections import deque

def min_rotations(board):
    R, C = len(board), len(board[0])
    dirs = {">": (0, 1), "<": (0, -1), "v": (1, 0), "^": (-1, 0)}
    INF = float("inf")
    dist = [[INF] * C for _ in range(R)]
    dist[0][0] = 0
    dq = deque([(0, 0)])
    while dq:
        r, c = dq.popleft()
        d = dist[r][c]
        for ch, (dr, dc) in dirs.items():
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C:
                w = 0 if board[r][c] == ch else 1
                if d + w < dist[nr][nc]:
                    dist[nr][nc] = d + w
                    (dq.appendleft if w == 0 else dq.append)((nr, nc))
    return dist[R - 1][C - 1]
\`\`\`

A deque mantém a invariante "a frente tem distância \`d\` e o fundo, no máximo \`d + 1\`" — por isso funciona como
uma fila de prioridade de graça.

**Complexidade:** O(R · C) de tempo e espaço.
`,
  timeComplexity: 'O(R·C)',
  spaceComplexity: 'O(R·C)',
});
