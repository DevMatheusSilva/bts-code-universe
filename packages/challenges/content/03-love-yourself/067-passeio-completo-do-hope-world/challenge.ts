import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 67,
  slug: 'passeio-completo-do-hope-world',
  title: 'O Passeio Completo pelo Palco do Hope World',
  level: 'love-yourself',
  difficulty: 'hard',
  primaryTopic: 'grids',
  secondaryTopics: ['dfs', 'recursion'],
  mechanic: 'count-hamiltonian-grid-walks',

  story: `
Para a abertura do solo "Hope World", o palco é um piso de LED em grade. O J-Hope entra pela célula \`S\` e precisa
terminar a coreografia na célula \`E\`, onde sobe a plataforma. A regra artística dele é exigente: cada passo vai
para uma célula vizinha (cima, baixo, esquerda, direita), e ele precisa **acender todas as células livres**
exatamente **uma vez** — nenhuma pode ficar apagada e nenhuma pode ser pisada duas vezes. Células \`#\` são
estruturas do cenário.

O diretor de palco quer saber **quantas coreografias diferentes** cumprem a regra, para o J-Hope escolher a mais
bonita.
`,

  statement: `
Você recebe \`stage\`, uma lista de strings com:

- \`S\`: início (exatamente um); \`E\`: fim (exatamente um);
- \`.\`: célula livre; \`#\`: obstáculo.

Conte quantos caminhos começam em \`S\`, terminam em \`E\`, andam só entre vizinhos ortogonais e passam por
**todas** as células não-obstáculo (incluindo \`S\` e \`E\`) **exatamente uma vez**.
`,

  inputDescription: '`stage`: lista de linhas da grade.',
  outputDescription: 'O número de passeios completos de `S` até `E`.',
  constraints: ['1 ≤ linhas × colunas ≤ 20', 'Exatamente um `S` e um `E`.'],
  learningObjectives: [
    'Explorar **todos** os caminhos possíveis com DFS recursiva, marcando e desmarcando células.',
    'Usar uma contagem de células restantes para saber quando o caminho está completo.',
    'Entender por que esse tipo de busca é exponencial e só serve para grades pequenas.',
  ],

  examples: [
    { args: { stage: ['S..', '...', '..E'] }, output: 2, explanation: 'Os dois passeios em "serpentina": um começa indo para a direita e o outro, para baixo.' },
    { args: { stage: ['S.', '.E'] }, output: 0, explanation: 'Qualquer caminho de S até E com 2 passos pula uma célula livre.' },
    { args: { stage: ['S.E'] }, output: 1, explanation: 'Só há um jeito: S → . → E.' },
  ],

  hints: [
    'Conte quantas células não são `#`. Um passeio válido visita exatamente essa quantidade de células.',
    'DFS recursiva a partir de `S`: marque a célula atual como visitada, tente os 4 vizinhos livres e não visitados, e **desmarque** ao voltar.',
    'Ao chegar em `E`, conte 1 só se o número de células visitadas for igual ao total. Senão, esse caminho não serve (e não continue a partir de `E`).',
  ],

  signature: {
    functionName: 'full_stage_walks',
    params: [{ name: 'stage', type: 'list[str]' }],
    returnType: 'int',
  },

  solutionExplanation: `
Precisamos **enumerar** caminhos, não só achar um: uma DFS que marca, explora e desmarca.

\`\`\`python
def full_stage_walks(stage):
    R, C = len(stage), len(stage[0])
    free = sum(ch != "#" for row in stage for ch in row)
    for r in range(R):
        for c in range(C):
            if stage[r][c] == "S": sr, sc = r, c
    seen = [[False] * C for _ in range(R)]

    def dfs(r, c, visited):
        if stage[r][c] == "E":
            return 1 if visited == free else 0
        total = 0
        for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
            if 0 <= nr < R and 0 <= nc < C and stage[nr][nc] != "#" and not seen[nr][nc]:
                seen[nr][nc] = True
                total += dfs(nr, nc, visited + 1)
                seen[nr][nc] = False      # desfaz para os próximos caminhos
        return total

    seen[sr][sc] = True
    return dfs(sr, sc, 1)
\`\`\`

O número de caminhos pode crescer exponencialmente com o tamanho da grade — por isso o limite de 20 células.
No Nível 4, essa técnica de "marcar e desmarcar" ganha nome: **backtracking**; no Nível 5, você vai ver como
**bitmasks** e DP aceleram problemas parecidos.

**Complexidade:** exponencial no número de células livres (até ~3ⁿ), O(n) de pilha.
`,
  timeComplexity: 'O(3ⁿ)',
  spaceComplexity: 'O(n)',
});
