import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 51,
  slug: 'dependencias-do-album',
  title: 'O Impasse na Produção do Álbum',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'graphs',
  secondaryTopics: ['dfs'],
  mechanic: 'directed-cycle-detection',

  story: `
A produção do novo álbum virou um quebra-cabeça de dependências: a mixagem de uma faixa só começa depois do vocal;
o clipe só depois da mixagem; o teaser só depois do clipe… O Suga montou uma lista de "a tarefa \`a\` precisa
estar pronta antes da tarefa \`b\`". O problema é que cada integrante adicionou regras por conta própria, e o
cronograma parou: ninguém consegue começar nada.

O RM suspeita de um **impasse circular** — por exemplo, o V exigiu que a capa saísse antes do teaser, e o
Jungkook exigiu o teaser antes da capa. Antes de marcar reunião, ele quer saber se existe algum ciclo.
`,

  statement: `
Existem \`n\` tarefas (\`0\` a \`n − 1\`) e uma lista \`rules\` de pares \`[a, b]\` significando "a vem antes de b"
(aresta direcionada \`a → b\`).

Retorne \`True\` se existe um **ciclo direcionado** (um impasse), ou \`False\` caso contrário.
`,

  inputDescription: '`n`: número de tarefas. `rules`: lista de arestas direcionadas `[a, b]`.',
  outputDescription: '`True` se existe ciclo direcionado; `False` caso contrário.',
  constraints: ['1 ≤ n ≤ 2 · 10⁴', '0 ≤ len(rules) ≤ 3 · 10⁴', '0 ≤ a, b < n (pode haver `a == b`)'],
  learningObjectives: [
    'Detectar ciclos em grafos **direcionados** com DFS de três cores (branco, cinza, preto).',
    'Entender por que "já visitado" não basta: só uma aresta para um vértice **em processamento** indica ciclo.',
  ],

  examples: [
    { args: { n: 3, rules: [[0, 1], [1, 2], [2, 0]] }, output: true, explanation: '0 → 1 → 2 → 0: impasse.' },
    { args: { n: 4, rules: [[0, 1], [0, 2], [1, 3], [2, 3]] }, output: false, explanation: 'O 3 depende de dois caminhos, mas nada volta para trás: não há ciclo.' },
    { args: { n: 2, rules: [[1, 1]] }, output: true, explanation: 'Uma tarefa que depende de si mesma é um ciclo.' },
  ],

  hints: [
    'Num grafo direcionado, chegar num vértice já visitado não significa ciclo (veja o exemplo 2: o 3 é alcançado duas vezes).',
    'Use três estados: 0 = não visitado, 1 = na pilha da DFS atual (em processamento), 2 = concluído. Uma aresta para um vértice no estado 1 fecha um ciclo.',
    'Alternativa: algoritmo de Kahn — remova repetidamente vértices sem dependências pendentes. Se sobrar algum, há ciclo. (Evita recursão profunda.)',
  ],

  signature: {
    functionName: 'has_deadlock',
    params: [
      { name: 'n', type: 'int' },
      { name: 'rules', type: 'list[list[int]]' },
    ],
    returnType: 'bool',
  },

  solutionExplanation: `
O jeito mais robusto em Python (sem recursão) é o **algoritmo de Kahn**: um vértice sem arestas chegando pode ser
"feito"; ao fazê-lo, removemos suas arestas de saída. Se todo vértice puder ser feito, não há ciclo.

\`\`\`python
from collections import deque

def has_deadlock(n, rules):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in rules:
        adj[a].append(b)
        indeg[b] += 1
    q = deque(v for v in range(n) if indeg[v] == 0)
    done = 0
    while q:
        u = q.popleft(); done += 1
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return done < n
\`\`\`

A alternativa com DFS de três cores também é O(n + m): uma aresta para um vértice "cinza" (ainda na pilha)
significa que voltamos a um ancestral — um ciclo. No Nível 4 você vai usar a mesma ideia para **ordenar** as
tarefas (ordenação topológica).

**Complexidade:** O(n + m) de tempo e espaço.
`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(n + m)',
});
