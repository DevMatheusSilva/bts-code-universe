import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 95,
  slug: 'producao-paralela-do-album',
  title: 'A Produção Paralela do Álbum de Aniversário',
  level: 'bts-legend',
  difficulty: 'hard',
  primaryTopic: 'graph-optimization',
  secondaryTopics: ['topological-sort', 'dynamic-programming'],
  mechanic: 'critical-path-time',

  story: `
Para o álbum de aniversário do grupo, a gravadora montou uma força-tarefa enorme: \`n\` tarefas (composição,
gravação, mixagem, fotos, clipe…), cada uma com sua **duração**. Há equipe de sobra, então **tarefas
independentes podem acontecer ao mesmo tempo** — mas uma tarefa só começa quando **todas** as suas dependências
terminaram.

O Suga, como produtor executivo, precisa anunciar a data de lançamento. Qual é o **menor tempo total** para
terminar tudo? (Spoiler do Suga: é o tamanho do caminho mais longo de dependências — o "caminho crítico".)
`,

  statement: `
Existem \`n\` tarefas (\`0\` a \`n − 1\`); a tarefa \`i\` leva \`duration[i]\` dias. Cada par \`[a, b]\` em \`deps\` diz que
\`b\` só começa depois que \`a\` termina. Com paralelismo ilimitado, retorne o **menor número de dias** para concluir
todas as tarefas.

É garantido que as dependências não têm ciclos.
`,

  inputDescription: '`duration`: duração de cada tarefa. `deps`: dependências `[a, b]` (a antes de b), sem ciclos.',
  outputDescription: 'O tempo mínimo para concluir tudo.',
  constraints: ['1 ≤ n ≤ 2 · 10⁴', '0 ≤ len(deps) ≤ 3 · 10⁴', '1 ≤ duration[i] ≤ 10³'],
  learningObjectives: [
    'Calcular o instante mais cedo de término de cada tarefa em ordem topológica.',
    'Reconhecer o **caminho crítico**: o caminho mais longo num DAG ponderado nos vértices.',
  ],

  examples: [
    { args: { duration: [3, 2, 5, 4], deps: [[0, 2], [1, 2], [2, 3]] }, output: 12, explanation: 'Tarefas 0 e 1 em paralelo (até o dia 3); a 2 termina no dia 8; a 3, no dia 12.' },
    { args: { duration: [5, 1, 1], deps: [] }, output: 5, explanation: 'Tudo em paralelo: o mais longo dita o prazo.' },
  ],

  hints: [
    'O término mais cedo de uma tarefa é `duration[b] + max(término de suas dependências)` (ou só `duration[b]`, se não tiver dependências).',
    'Calcule isso em **ordem topológica** (Kahn): quando uma tarefa sai da fila, todas as dependências dela já têm término calculado.',
    'A resposta é o maior término entre todas as tarefas.',
  ],

  signature: {
    functionName: 'release_day',
    params: [
      { name: 'duration', type: 'list[int]' },
      { name: 'deps', type: 'list[list[int]]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Com paralelismo ilimitado, cada tarefa começa assim que a **última** dependência termina. Propagamos esse
"término mais cedo" na ordem topológica:

\`\`\`python
from collections import deque

def release_day(duration, deps):
    n = len(duration)
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in deps:
        adj[a].append(b); indeg[b] += 1
    start = [0] * n                      # início mais cedo
    q = deque(v for v in range(n) if indeg[v] == 0)
    finish = 0
    while q:
        u = q.popleft()
        end = start[u] + duration[u]
        finish = max(finish, end)
        for v in adj[u]:
            start[v] = max(start[v], end)
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return finish
\`\`\`

O prazo é o comprimento do **caminho mais longo** no DAG (soma das durações). Encontrar caminhos mais longos é
difícil em grafos gerais, mas fácil em DAGs — graças à ordem topológica. Essa é a base do método CPM, usado em
gestão de projetos.

**Complexidade:** O(n + m) de tempo e espaço.
`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(n + m)',
});
