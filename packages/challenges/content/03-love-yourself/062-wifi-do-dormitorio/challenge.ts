import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 62,
  slug: 'wifi-do-dormitorio',
  title: 'O Wi-Fi do Dormitório Novo',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'grids',
  secondaryTopics: ['bfs'],
  mechanic: 'multi-source-grid-distance',

  story: `
No dormitório novo, o sinal de Wi-Fi é um drama: o Suga reclama que o quarto dele "nem existe para o roteador",
e o Jungkook precisa de sinal no estúdio de gravação para fazer live. O RM pegou a planta do andar e marcou os
**roteadores** (\`R\`), as **paredes de concreto** (\`#\`, que o sinal não atravessa) e o resto (\`.\`).

O sinal se espalha célula por célula nas quatro direções. Para cada cômodo, o RM quer saber a **distância até o
roteador mais próximo** — assim ele decide onde colocar um repetidor.
`,

  statement: `
Você recebe \`plan\`, uma lista de strings com \`R\` (roteador), \`#\` (parede) e \`.\` (chão).

Retorne uma matriz \`dist\` do mesmo tamanho em que:

- \`dist[r][c]\` é o menor número de passos ortogonais (sem atravessar paredes) de \`(r, c)\` até **algum**
  roteador;
- roteadores têm distância \`0\`;
- paredes e células que nenhum roteador alcança têm \`-1\`.
`,

  inputDescription: '`plan`: lista de linhas com `R`, `#` e `.`.',
  outputDescription: 'Matriz de inteiros com a distância de cada célula ao roteador mais próximo (ou `-1`).',
  constraints: ['1 ≤ linhas, colunas ≤ 120', 'Pode haver zero roteadores.'],
  learningObjectives: [
    'Usar BFS com **várias origens**: todas entram na fila com distância 0.',
    'Evitar rodar uma BFS por roteador (o que seria lento).',
  ],

  examples: [
    { args: { plan: ['R..', '.#.', '..R'] }, output: [[0, 1, 2], [1, -1, 1], [2, 1, 0]], explanation: 'Cada célula pega o roteador mais próximo; o centro é parede.' },
    { args: { plan: ['R#.'] }, output: [[0, -1, -1]], explanation: 'A parede impede o sinal de chegar à última célula.' },
  ],

  hints: [
    'Rodar uma BFS a partir de cada roteador e tirar o mínimo funciona, mas pode custar (roteadores × células).',
    'Coloque **todos** os roteadores na fila no começo, com distância 0. A BFS expande de todos ao mesmo tempo.',
    'Como as ondas crescem juntas, a primeira vez que uma célula é alcançada é pelo roteador mais próximo.',
  ],

  signature: {
    functionName: 'signal_map',
    params: [{ name: 'plan', type: 'list[str]' }],
    returnType: 'list[list[int]]',
  },

  solutionExplanation: `
A **BFS multi-origem** é como se existisse um "super-roteador" ligado a todos os roteadores reais: começamos com
todos na fila.

\`\`\`python
from collections import deque

def signal_map(plan):
    R, C = len(plan), len(plan[0])
    dist = [[-1] * C for _ in range(R)]
    q = deque()
    for r in range(R):
        for c in range(C):
            if plan[r][c] == "R":
                dist[r][c] = 0
                q.append((r, c))
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and plan[nr][nc] != "#" and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return dist
\`\`\`

Cada célula entra na fila uma única vez, independentemente de quantos roteadores existam.

**Complexidade:** O(R · C) de tempo e espaço.
`,
  timeComplexity: 'O(R·C)',
  spaceComplexity: 'O(R·C)',
});
