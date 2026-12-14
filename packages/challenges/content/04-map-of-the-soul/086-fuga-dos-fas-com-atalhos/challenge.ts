import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 86,
  slug: 'fuga-dos-fas-com-atalhos',
  title: 'A Fuga pelos Bastidores com Atalhos',
  level: 'map-of-the-soul',
  difficulty: 'hard',
  primaryTopic: 'shortest-paths',
  secondaryTopics: ['bfs', 'grids'],
  mechanic: 'grid-bfs-with-k-removals',

  story: `
Depois do show, o Jungkook precisa sair dos bastidores até a van **sem ser visto** — os corredores estão lotados
de caixas de equipamento (\`#\`). A equipe técnica pode **remover** algumas caixas pelo caminho, mas só tem tempo
para tirar no máximo \`k\` delas.

O Jungkook começa no canto superior esquerdo e a van está no canto inferior direito. Ele anda nas quatro direções,
um passo por vez. Qual é o **menor número de passos** até a van, usando no máximo \`k\` remoções?
`,

  statement: `
Você recebe \`hall\`, uma lista de strings com \`.\` (livre) e \`#\` (caixa), e um inteiro \`k\`. Partindo de \`(0, 0)\`,
chegue a \`(R − 1, C − 1)\` com movimentos ortogonais. Entrar numa célula com \`#\` consome uma remoção; no total, no
máximo \`k\` remoções podem ser usadas.

Retorne o menor número de passos, ou \`-1\` se for impossível. As células de início e fim são sempre livres.
`,

  inputDescription: '`hall`: grade de `.` e `#`. `k`: remoções disponíveis.',
  outputDescription: 'O menor número de passos até o canto oposto, ou `-1`.',
  constraints: ['1 ≤ linhas, colunas ≤ 40', '0 ≤ k ≤ 40'],
  learningObjectives: [
    'Ampliar o **estado** da busca: não só a posição, mas também quantas remoções restam.',
    'Aplicar BFS num grafo de estados `(linha, coluna, remoções)`.',
  ],

  examples: [
    { args: { hall: ['...', '##.', '...', '.##', '...'], k: 1 }, output: 6, explanation: 'Removendo uma caixa da linha 3, o caminho reto para baixo e depois à direita tem 6 passos.' },
    { args: { hall: ['.##', '###', '##.'], k: 1 }, output: -1, explanation: 'Qualquer caminho precisa atravessar pelo menos 2 caixas.' },
  ],

  hints: [
    'Uma BFS só por posição falha: chegar a uma célula com mais remoções sobrando pode ser melhor, mesmo que mais tarde.',
    'O estado é `(r, c, usadas)`. Marque visitados por estado, não só por célula.',
    'Otimização: guarde para cada célula o **menor** número de remoções já usado ao chegar nela; um estado que chega com mais remoções gastas (e não antes) pode ser descartado.',
  ],

  signature: {
    functionName: 'escape_steps',
    params: [
      { name: 'hall', type: 'list[str]' },
      { name: 'k', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
A ideia-chave é **enriquecer o estado**. Cada estado \`(r, c, usadas)\` é um vértice; mover-se custa 1 passo. A BFS
nesse grafo maior dá a resposta:

\`\`\`python
from collections import deque

def escape_steps(hall, k):
    R, C = len(hall), len(hall[0])
    seen = [[[False] * (k + 1) for _ in range(C)] for _ in range(R)]
    seen[0][0][0] = True
    q = deque([(0, 0, 0, 0)])           # r, c, usadas, passos
    while q:
        r, c, used, steps = q.popleft()
        if (r, c) == (R - 1, C - 1):
            return steps
        for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
            if 0 <= nr < R and 0 <= nc < C:
                nu = used + (hall[nr][nc] == "#")
                if nu <= k and not seen[nr][nc][nu]:
                    seen[nr][nc][nu] = True
                    q.append((nr, nc, nu, steps + 1))
    return -1
\`\`\`

O número de estados é \`R · C · (k + 1)\` — esse é o preço de lembrar das remoções. Uma observação útil: se
\`k ≥ R + C − 3\`, dá para ir em linha reta removendo tudo, e a resposta é \`R + C − 2\`.

**Complexidade:** O(R · C · k) de tempo e espaço.
`,
  timeComplexity: 'O(R·C·k)',
  spaceComplexity: 'O(R·C·k)',
});
