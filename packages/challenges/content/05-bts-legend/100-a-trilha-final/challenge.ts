import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 100,
  slug: 'a-trilha-final',
  title: 'A Trilha Final: Rumo ao Palco',
  level: 'bts-legend',
  difficulty: 'hard',
  primaryTopic: 'mixed-algorithms',
  secondaryTopics: ['binary-search', 'bfs', 'grids', 'graph-optimization'],
  mechanic: 'minimax-path-binary-search-bfs',

  story: `
É o último desafio — e o último show da era. Os sete precisam atravessar o **campo do estádio**, do portão no
canto superior esquerdo até o **palco** no canto inferior direito. Cada célula do mapa tem uma **altura de
multidão**: quanto maior, mais difícil passar (e mais ARMYs chorando de emoção). Eles andam nas quatro direções.

A segurança só precisa saber uma coisa: qual é o **menor valor possível da maior altura** encontrada no caminho
— ou seja, entre todos os caminhos, aquele cujo pior ponto é o mais tranquilo. Para isso, o RM juntou tudo o que
aprendeu na jornada: **busca binária na resposta** + **BFS** para checar se um limite é viável. Juntos, como
sempre.
`,

  statement: `
Você recebe \`crowd\`, uma matriz \`R × C\` de inteiros. Um caminho vai de \`(0, 0)\` até \`(R − 1, C − 1)\` por células
vizinhas ortogonalmente; seu **esforço** é o **maior** valor de \`crowd\` entre as células do caminho (incluindo
início e fim).

Retorne o **menor esforço** possível entre todos os caminhos.
`,

  inputDescription: '`crowd`: matriz de alturas de multidão.',
  outputDescription: 'O menor valor máximo possível ao longo de um caminho do canto superior esquerdo ao inferior direito.',
  constraints: ['1 ≤ R, C ≤ 120', '0 ≤ crowd[r][c] ≤ 10⁶'],
  learningObjectives: [
    'Combinar técnicas: busca binária sobre o valor da resposta + BFS como verificador.',
    'Reconhecer a monotonicidade: se dá para passar com limite `L`, dá com qualquer limite maior.',
    'Comparar com alternativas (Dijkstra minimax, union-find por ordem de valor).',
  ],

  examples: [
    { args: { crowd: [[1, 2, 2], [3, 8, 2], [5, 3, 5]] }, output: 5, explanation: 'O caminho 1 → 2 → 2 → 2 → 5 tem máximo 5; o fim já vale 5, então não dá para fazer melhor.' },
    { args: { crowd: [[3, 9], [9, 4]] }, output: 9, explanation: 'Qualquer caminho passa por um 9.' },
  ],

  hints: [
    'Dado um limite `L`, é fácil responder "existe caminho usando só células com valor ≤ L?" — é uma BFS comum.',
    'A resposta "sim/não" é monotônica em `L`. Faça busca binária em `L` entre `max(início, fim)` e o maior valor da matriz.',
    'Também dá para usar Dijkstra trocando "soma" por "máximo" no relaxamento — ou ordenar as células e uni-las com union-find até início e fim se conectarem.',
  ],

  signature: {
    functionName: 'final_path_effort',
    params: [{ name: 'crowd', type: 'list[list[int]]' }],
    returnType: 'int',
  },

  solutionExplanation: `
O desafio final junta três ideias da jornada: **busca binária na resposta** (Desafio 29), **BFS em grade**
(Desafio 58) e o raciocínio de **otimização de caminhos** dos níveis finais.

\`\`\`python
from collections import deque

def final_path_effort(crowd):
    R, C = len(crowd), len(crowd[0])

    def can_pass(limit):
        if crowd[0][0] > limit:
            return False
        seen = [[False] * C for _ in range(R)]
        seen[0][0] = True
        q = deque([(0, 0)])
        while q:
            r, c = q.popleft()
            if (r, c) == (R - 1, C - 1):
                return True
            for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
                if 0 <= nr < R and 0 <= nc < C and not seen[nr][nc] and crowd[nr][nc] <= limit:
                    seen[nr][nc] = True
                    q.append((nr, nc))
        return False

    values = sorted({v for row in crowd for v in row})
    lo, hi = 0, len(values) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if can_pass(values[mid]):
            hi = mid
        else:
            lo = mid + 1
    return values[lo]
\`\`\`

Buscar entre os **valores existentes** (ordenados) garante que a resposta é um valor real da matriz e reduz o
número de BFS para O(log(R·C)).

Parabéns por chegar até aqui. Cem desafios, cinco eras: do Debut à Lenda. 💜

**Complexidade:** O(R · C · log(R · C)) de tempo, O(R · C) de espaço.
`,
  timeComplexity: 'O(R·C·log(R·C))',
  spaceComplexity: 'O(R·C)',
});
