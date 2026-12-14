import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 66,
  slug: 'ilhas-do-festa',
  title: 'As Ilhas de ARMYs no BTS Festa',
  level: 'love-yourself',
  difficulty: 'easy',
  primaryTopic: 'grids',
  secondaryTopics: ['dfs', 'bfs'],
  mechanic: 'count-islands',

  story: `
No BTS Festa, a câmera aérea do drone fotografou o gramado do parque: cada célula da foto mostra se há **ARMYs**
(\`A\`) ou **gramado vazio** (\`.\`). ARMYs em células vizinhas (cima, baixo, esquerda, direita) formam uma mesma
**ilha** de fãs, cantando junto.

O Jimin quer mandar um "olá" especial para **cada ilha** durante o show. Quantas ilhas existem?
`,

  statement: `
Você recebe \`photo\`, uma lista de strings com \`A\` e \`.\`. Duas células \`A\` pertencem à mesma ilha se forem
vizinhas na horizontal ou na vertical (diagonais **não** contam), direta ou indiretamente.

Retorne o número de ilhas.
`,

  inputDescription: '`photo`: lista de linhas com `A` (ARMYs) e `.` (gramado).',
  outputDescription: 'Quantas ilhas de ARMYs existem.',
  constraints: ['1 ≤ linhas, colunas ≤ 200'],
  learningObjectives: [
    'Contar componentes conexos numa grade (o "flood fill").',
    'Marcar células visitadas para não contar a mesma ilha duas vezes.',
  ],

  examples: [
    { args: { photo: ['AA..', 'A..A', '...A', 'A...'] }, output: 3, explanation: 'Ilhas: as três células no canto superior esquerdo, as duas na direita e a solitária embaixo.' },
    { args: { photo: ['A.A', '.A.', 'A.A'] }, output: 5, explanation: 'Diagonais não conectam: são 5 ilhas separadas.' },
  ],

  hints: [
    'Percorra todas as células. Ao achar um `A` ainda não visitado, você descobriu uma ilha nova.',
    'Daí, "inunde" a ilha inteira com BFS ou DFS (pilha), marcando cada célula como visitada.',
    'Grades de 200 × 200 podem ter uma ilha de 40 000 células: prefira pilha/fila explícita à recursão.',
  ],

  signature: {
    functionName: 'count_islands',
    params: [{ name: 'photo', type: 'list[str]' }],
    returnType: 'int',
  },

  solutionExplanation: `
É o mesmo "contar componentes" do Desafio 49, com o grafo implícito na grade:

\`\`\`python
def count_islands(photo):
    R, C = len(photo), len(photo[0])
    seen = [[False] * C for _ in range(R)]
    islands = 0
    for r in range(R):
        for c in range(C):
            if photo[r][c] != "A" or seen[r][c]:
                continue
            islands += 1
            seen[r][c] = True
            stack = [(r, c)]
            while stack:
                y, x = stack.pop()
                for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                    if 0 <= ny < R and 0 <= nx < C and photo[ny][nx] == "A" and not seen[ny][nx]:
                        seen[ny][nx] = True
                        stack.append((ny, nx))
    return islands
\`\`\`

O "flood fill" é o algoritmo do balde de tinta dos editores de imagem.

**Complexidade:** O(R · C) de tempo e espaço.
`,
  timeComplexity: 'O(R·C)',
  spaceComplexity: 'O(R·C)',
});
