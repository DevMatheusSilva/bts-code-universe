import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 88,
  slug: 'cronograma-do-comeback',
  title: 'O Cronograma do Comeback',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'topological-sort',
  secondaryTopics: ['heaps', 'graphs'],
  mechanic: 'lexicographic-topological-order',

  story: `
Lembra do impasse na produção do álbum (Desafio 51)? Resolvido o conflito, agora o RM precisa do **cronograma**:
uma ordem para executar as \`n\` tarefas do comeback respeitando todas as dependências "\`a\` antes de \`b\`".

Muitas ordens podem ser válidas. Para evitar discussões (o V e o Jimin queriam ordens diferentes), o RM decretou:
entre as tarefas disponíveis a cada momento, faz-se primeiro a de **menor número**. Se houver um ciclo, não
existe cronograma — e a resposta é uma lista vazia.
`,

  statement: `
Existem \`n\` tarefas (\`0\` a \`n − 1\`) e uma lista \`deps\` de pares \`[a, b]\` ("a antes de b").

Retorne a ordenação topológica **lexicograficamente menor**: a cada passo, entre as tarefas cujas dependências já
foram todas cumpridas, escolha a de menor número. Se houver um ciclo, retorne \`[]\`.
`,

  inputDescription: '`n`: número de tarefas. `deps`: dependências `[a, b]`.',
  outputDescription: 'A ordem das tarefas, ou `[]` se houver ciclo.',
  constraints: ['1 ≤ n ≤ 2 · 10⁴', '0 ≤ len(deps) ≤ 3 · 10⁴'],
  learningObjectives: [
    'Implementar o algoritmo de Kahn para ordenação topológica.',
    'Trocar a fila por um **heap** para obter a menor ordem lexicográfica.',
    'Detectar ciclos pelo número de tarefas processadas.',
  ],

  examples: [
    { args: { n: 4, deps: [[1, 0], [2, 0], [3, 1]] }, output: [2, 3, 1, 0], explanation: 'No início estão livres 2 e 3: vai o 2. Depois só o 3; o 3 libera o 1; o 1 (junto com o 2, já feito) libera o 0.' },
    { args: { n: 2, deps: [[0, 1], [1, 0]] }, output: [], explanation: 'Ciclo: não há cronograma possível.' },
  ],

  hints: [
    'Calcule o grau de entrada de cada tarefa (quantas dependências pendentes ela tem).',
    'Coloque num **min-heap** todas as tarefas com grau 0. Repetidamente, tire a menor, adicione à ordem e decremente o grau das tarefas que dependem dela.',
    'Se a ordem final tiver menos de `n` tarefas, havia um ciclo.',
  ],

  signature: {
    functionName: 'comeback_schedule',
    params: [
      { name: 'n', type: 'int' },
      { name: 'deps', type: 'list[list[int]]' },
    ],
    returnType: 'list[int]',
  },

  solutionExplanation: `
O algoritmo de Kahn com uma fila dá **uma** ordenação topológica; com um **heap**, dá a menor lexicograficamente:

\`\`\`python
import heapq

def comeback_schedule(n, deps):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in deps:
        adj[a].append(b)
        indeg[b] += 1
    heap = [v for v in range(n) if indeg[v] == 0]
    heapq.heapify(heap)
    order = []
    while heap:
        u = heapq.heappop(heap)
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                heapq.heappush(heap, v)
    return order if len(order) == n else []
\`\`\`

Escolher sempre a menor disponível é seguro: adiar uma tarefa menor nunca ajuda a ordem a ficar
lexicograficamente menor.

**Complexidade:** O((n + m) log n) de tempo, O(n + m) de espaço.
`,
  timeComplexity: 'O((n + m) log n)',
  spaceComplexity: 'O(n + m)',
});
