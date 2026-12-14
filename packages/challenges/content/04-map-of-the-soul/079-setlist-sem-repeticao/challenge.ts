import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 79,
  slug: 'setlist-sem-repeticao',
  title: 'O Medley Exato do Encore',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'backtracking',
  secondaryTopics: ['sorting', 'recursion'],
  mechanic: 'combination-sum-unique',

  story: `
O encore do show tem um tempo **exato** de \`target\` minutos antes de os fogos começarem. O RM tem uma lista de
trechos de músicas que podem entrar no medley, cada um com sua duração — e algumas durações **se repetem** (vários
trechos de 3 minutos, por exemplo). Cada trecho só pode tocar **uma vez**.

O Jin quer ver todas as opções de medley que fecham **exatamente** o tempo, mas sem listar opções "iguais": dois
medleys com as mesmas durações contam como o mesmo (o público só sente o tempo, segundo o Suga).
`,

  statement: `
Você recebe \`clips\` (durações, **podem repetir**) e \`target\`. Retorne todas as combinações **distintas** de
durações — usando cada posição de \`clips\` no máximo uma vez — cuja soma é \`target\`.

Combinações com o mesmo multiconjunto de valores contam como uma só. A ordem das combinações e dentro delas não
importa.
`,

  inputDescription: '`clips`: durações dos trechos (com possíveis repetições). `target`: tempo exato.',
  outputDescription: 'Lista das combinações distintas que somam `target`.',
  constraints: ['1 ≤ len(clips) ≤ 30', '1 ≤ clips[i] ≤ 30', '1 ≤ target ≤ 40', 'No máximo 500 combinações nos testes.'],
  learningObjectives: [
    'Fazer backtracking sem reutilizar elementos (avançar o índice).',
    'Pular valores repetidos **no mesmo nível** da recursão para não gerar duplicatas.',
  ],

  examples: [
    { args: { clips: [10, 1, 2, 7, 6, 1, 5], target: 8 }, output: [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]], explanation: 'Os dois "1" podem entrar juntos em [1,1,6], mas [1,7] aparece uma vez só.' },
    { args: { clips: [2, 5, 2, 1, 2], target: 5 }, output: [[1, 2, 2], [5]], explanation: 'Três trechos de 2 minutos, mas [1,2,2] conta uma vez.' },
  ],

  hints: [
    'Ordene `clips`. Assim, valores iguais ficam lado a lado.',
    '`explore(start, restante)`: para `i` de `start` em diante, escolha `clips[i]` e chame `explore(i + 1, ...)` — `i + 1` porque cada trecho só toca uma vez.',
    'No mesmo laço, se `i > start` e `clips[i] == clips[i − 1]`, pule: escolher esse valor neste nível geraria as mesmas combinações do anterior.',
  ],

  signature: {
    functionName: 'encore_medleys',
    params: [
      { name: 'clips', type: 'list[int]' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'list[list[int]]',
    comparator: 'unordered_deep',
  },

  solutionExplanation: `
A diferença para o Desafio 72 é dupla: cada elemento é usado no máximo uma vez (\`i + 1\`) e há valores repetidos
(o "pular iguais no mesmo nível").

\`\`\`python
def encore_medleys(clips, target):
    clips = sorted(clips)
    out, path = [], []
    def explore(start, remaining):
        if remaining == 0:
            out.append(path[:]); return
        for i in range(start, len(clips)):
            if i > start and clips[i] == clips[i - 1]:
                continue                   # mesmo valor, mesmo nível: duplicata
            if clips[i] > remaining:
                break
            path.append(clips[i])
            explore(i + 1, remaining - clips[i])
            path.pop()
    explore(0, target)
    return out
\`\`\`

O \`i > start\` é sutil: ele permite usar dois "1" **em níveis diferentes** (\`[1, 1, 6]\`), mas impede começar
duas vezes um ramo com "1" no mesmo nível.

**Complexidade:** exponencial no pior caso (O(2ⁿ)), com podas.
`,
  timeComplexity: 'O(2ⁿ)',
  spaceComplexity: 'O(n)',
});
