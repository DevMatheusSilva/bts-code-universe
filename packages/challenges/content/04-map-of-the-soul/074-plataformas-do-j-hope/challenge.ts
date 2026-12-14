import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 74,
  slug: 'plataformas-do-j-hope',
  title: 'Os Saltos nas Plataformas do J-Hope',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'greedy',
  secondaryTopics: ['arrays', 'dynamic-programming'],
  mechanic: 'min-jumps',

  story: `
No palco de "Ego", o J-Hope atravessa uma fileira de **plataformas elevatórias** pulando de uma para outra. Cada
plataforma \`i\` tem uma mola com alcance \`reach[i]\`: dali, ele pode pular para qualquer plataforma entre \`i + 1\`
e \`i + reach[i]\`. Ele começa na plataforma \`0\` e precisa chegar à **última**.

Cada pulo é um momento de câmera, e o diretor quer **o menor número de pulos** — para caber no tempo da música. Se
for impossível chegar ao fim, a resposta é \`-1\` (e o J-Hope vai de escada, com estilo).
`,

  statement: `
Você recebe \`reach\`, uma lista de inteiros não negativos. Partindo do índice \`0\`, a cada pulo você pode ir do
índice \`i\` para qualquer índice \`j\` com \`i < j ≤ i + reach[i]\`.

Retorne o **menor número de pulos** para chegar ao último índice, ou \`-1\` se for impossível. (Com uma só
plataforma, a resposta é \`0\`.)
`,

  inputDescription: '`reach`: alcance da mola em cada plataforma.',
  outputDescription: 'O mínimo de pulos até a última plataforma, ou `-1`.',
  constraints: ['1 ≤ len(reach) ≤ 3 · 10⁴', '0 ≤ reach[i] ≤ 1000'],
  learningObjectives: [
    'Enxergar os pulos como "camadas" de uma BFS sobre intervalos.',
    'Resolver gulosamente em O(n), mantendo o alcance da camada atual e da próxima.',
  ],

  examples: [
    { args: { reach: [2, 3, 1, 1, 4] }, output: 2, explanation: '0 → 1 (alcance 3) → 4. Dois pulos.' },
    { args: { reach: [3, 2, 1, 0, 4] }, output: -1, explanation: 'Todas as rotas param na plataforma 3, que tem alcance 0.' },
    { args: { reach: [0] }, output: 0, explanation: 'Já está na última plataforma.' },
  ],

  hints: [
    'Uma DP `jumps[j] = 1 + min(jumps[i])` para todo `i` que alcança `j` funciona, mas é O(n · alcance).',
    'Pense em camadas: com 0 pulos alcança-se só `[0, 0]`. Com 1 pulo, tudo até `max(i + reach[i])` para `i` na camada anterior. E assim por diante.',
    'Percorra os índices guardando `fim_da_camada` e `mais_longe`. Ao passar de `fim_da_camada`, conte um pulo e avance a camada; se `mais_longe` não avançou, é impossível.',
  ],

  signature: {
    functionName: 'min_jumps',
    params: [{ name: 'reach', type: 'list[int]' }],
    returnType: 'int',
  },

  solutionExplanation: `
Os índices alcançáveis com \`k\` pulos formam sempre um **intervalo contínuo**. Basta estender o intervalo
camada por camada:

\`\`\`python
def min_jumps(reach):
    n = len(reach)
    jumps, layer_end, farthest = 0, 0, 0
    for i in range(n - 1):
        if i > layer_end:
            return -1                    # nem dá para chegar aqui
        farthest = max(farthest, i + reach[i])
        if i == layer_end:               # acabou a camada atual: pula
            if farthest <= i:
                return -1
            jumps += 1
            layer_end = farthest
            if layer_end >= n - 1:
                break
    return jumps
\`\`\`

É uma BFS em que cada "camada" é um intervalo, por isso não precisamos de fila. A escolha gulosa (estender o
máximo possível) é segura porque alcançar mais longe nunca atrapalha.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
