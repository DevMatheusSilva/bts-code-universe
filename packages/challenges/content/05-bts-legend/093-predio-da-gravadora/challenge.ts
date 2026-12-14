import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 93,
  slug: 'predio-da-gravadora',
  title: 'O Esconde-Esconde no Prédio da Gravadora',
  level: 'bts-legend',
  difficulty: 'hard',
  primaryTopic: 'mixed-algorithms',
  secondaryTopics: ['bfs', 'grids'],
  mechanic: 'grid-3d-bfs',

  story: `
Num episódio especial de "Run BTS", o Jungkook se escondeu em algum lugar do **prédio da gravadora** e os outros
precisam encontrá-lo. O prédio tem vários **andares**, cada um uma grade de salas; algumas salas estão trancadas
(\`#\`). Em cada passo, quem procura pode ir para uma sala vizinha no mesmo andar (norte, sul, leste, oeste) ou
usar a escada para a sala **exatamente acima ou abaixo**.

O Jimin começa em \`S\` e o Jungkook está em \`E\`. Quantos passos, no mínimo, o Jimin precisa?
`,

  statement: `
Você recebe \`floors\`, uma lista de andares; cada andar é uma lista de strings de mesmo tamanho (todos os andares
têm as mesmas dimensões). Os caracteres são \`.\` (livre), \`#\` (trancado), \`S\` (início, exatamente um) e \`E\`
(destino, exatamente um).

De \`(andar, linha, coluna)\` é possível ir para as 6 posições vizinhas (±1 em uma das coordenadas), se forem
livres. Retorne o menor número de passos de \`S\` até \`E\`, ou \`-1\`.
`,

  inputDescription: '`floors`: lista de andares (cada um, lista de linhas).',
  outputDescription: 'O mínimo de passos, ou `-1`.',
  constraints: ['1 ≤ andares, linhas, colunas ≤ 30'],
  learningObjectives: [
    'Generalizar a BFS em grade para três dimensões.',
    'Organizar os vetores de direção para 6 vizinhos.',
  ],

  examples: [
    { args: { floors: [['S..', '.#.', '...'], ['###', '##.', '###'], ['...', '...', '..E']] }, output: 6, explanation: 'Andar 0 até a sala (1,2), sobe pelo único buraco do andar 1, sobe ao andar 2 e anda até E.' },
    { args: { floors: [['S#'], ['#E']] }, output: -1, explanation: 'Acima do S há uma sala trancada, e ao lado também.' },
  ],

  hints: [
    'É uma BFS comum; só o número de vizinhos muda: `(±1,0,0)`, `(0,±1,0)`, `(0,0,±1)`.',
    'Guarde a distância num array 3D (ou num dicionário de tuplas).',
    'Verifique os limites das três coordenadas antes de olhar o caractere.',
  ],

  signature: {
    functionName: 'find_jungkook',
    params: [{ name: 'floors', type: 'list[list[str]]' }],
    returnType: 'int',
  },

  solutionExplanation: `
A BFS não se importa com a dimensão: só com "quais são os vizinhos".

\`\`\`python
from collections import deque

def find_jungkook(floors):
    F, R, C = len(floors), len(floors[0]), len(floors[0][0])
    for f in range(F):
        for r in range(R):
            for c in range(C):
                if floors[f][r][c] == "S": start = (f, r, c)
    dist = {start: 0}
    q = deque([start])
    moves = ((1,0,0), (-1,0,0), (0,1,0), (0,-1,0), (0,0,1), (0,0,-1))
    while q:
        f, r, c = q.popleft()
        if floors[f][r][c] == "E":
            return dist[(f, r, c)]
        for df, dr, dc in moves:
            nf, nr, nc = f + df, r + dr, c + dc
            if 0 <= nf < F and 0 <= nr < R and 0 <= nc < C \\
               and floors[nf][nr][nc] != "#" and (nf, nr, nc) not in dist:
                dist[(nf, nr, nc)] = dist[(f, r, c)] + 1
                q.append((nf, nr, nc))
    return -1
\`\`\`

Problemas "lendários" muitas vezes são algoritmos conhecidos num disfarce novo: reconhecer a BFS em 3D é a parte
difícil.

**Complexidade:** O(F · R · C) de tempo e espaço.
`,
  timeComplexity: 'O(F·R·C)',
  spaceComplexity: 'O(F·R·C)',
});
