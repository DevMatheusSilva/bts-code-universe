import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 64,
  slug: 'ranking-ao-vivo',
  title: 'O Pódio ao Vivo da Votação',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'heaps',
  secondaryTopics: ['simulation'],
  mechanic: 'kth-largest-stream',

  story: `
Durante a votação ao vivo de um prêmio de música, as notas dos jurados chegam **uma por vez** no telão. O Suga,
convidado do painel, precisa anunciar a cada nova nota qual é a **\`k\`-ésima maior nota até agora** — é ela que
define o corte do pódio.

O sistema do canal guarda todas as notas numa lista e reordena tudo a cada chegada; com milhares de notas,
o telão começou a travar e o Jin ficou fazendo piadas para ganhar tempo. O Suga acha que dá para manter só o que
importa.
`,

  statement: `
Você recebe \`k\` e \`scores\`, as notas na ordem de chegada. Depois de cada chegada, registre a \`k\`-ésima maior
nota recebida até então (contando repetições). Enquanto houver menos de \`k\` notas, registre \`-1\`.

Retorne a lista de registros, um por nota.
`,

  inputDescription: '`k`: a posição do corte. `scores`: notas na ordem de chegada.',
  outputDescription: 'Para cada prefixo de `scores`, a `k`-ésima maior nota (ou `-1`).',
  constraints: ['1 ≤ k ≤ 1000', '1 ≤ len(scores) ≤ 3 · 10⁴', '0 ≤ scores[i] ≤ 10⁶'],
  learningObjectives: [
    'Manter os k maiores elementos de um fluxo com um **min-heap de tamanho k**.',
    'Perceber que o topo do min-heap é exatamente a k-ésima maior.',
  ],

  examples: [
    { args: { k: 3, scores: [4, 5, 8, 2, 9, 3] }, output: [-1, -1, 4, 4, 5, 5], explanation: 'Após [4,5,8]: 3ª maior = 4. Chega 2: continua 4. Chega 9: os três maiores são 9,8,5 → 5. Chega 3: continua 5.' },
    { args: { k: 1, scores: [7, 3, 10] }, output: [7, 7, 10], explanation: 'Com k = 1, é o máximo até agora.' },
  ],

  hints: [
    'Você só precisa lembrar das **k maiores** notas vistas; as outras nunca mais serão a resposta.',
    'Guarde essas k notas num **min-heap**: o menor delas, `heap[0]`, é a k-ésima maior.',
    'Nova nota: se o heap tem menos de k, insira. Senão, se ela for maior que `heap[0]`, troque (`heapq.heapreplace`).',
  ],

  signature: {
    functionName: 'podium_cut',
    params: [
      { name: 'k', type: 'int' },
      { name: 'scores', type: 'list[int]' },
    ],
    returnType: 'list[int]',
  },

  solutionExplanation: `
O min-heap guarda o "clube dos k maiores"; o porteiro (o topo) é o menor membro — a resposta:

\`\`\`python
import heapq

def podium_cut(k, scores):
    heap, out = [], []
    for s in scores:
        if len(heap) < k:
            heapq.heappush(heap, s)
        elif s > heap[0]:
            heapq.heapreplace(heap, s)
        out.append(heap[0] if len(heap) == k else -1)
    return out
\`\`\`

Cada nota custa O(log k), em vez de O(n log n) para reordenar tudo. Usar um heap de **mínimo** para achar os
**maiores** parece contraintuitivo, mas é o que permite descartar rápido quem saiu do clube.

**Complexidade:** O(n log k) de tempo, O(k) de espaço.
`,
  timeComplexity: 'O(n log k)',
  spaceComplexity: 'O(k)',
});
