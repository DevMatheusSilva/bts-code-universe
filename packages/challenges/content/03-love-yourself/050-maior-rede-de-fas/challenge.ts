import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 50,
  slug: 'maior-rede-de-fas',
  title: 'O Maior Fã-Clube Unido do J-Hope',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'graphs',
  secondaryTopics: ['bfs', 'dfs'],
  mechanic: 'largest-component-size',

  story: `
O J-Hope quer gravar um **dance challenge** com ARMYs de várias cidades: cada cidade grava uma parte e passa a
"tocha" para uma cidade amiga. Só que a tocha só pode passar entre cidades que têm **rota de trem direta** entre si.
O vídeo final terá o maior número possível de cidades — então ele precisa saber o tamanho do maior grupo de
cidades ligadas por trem (direta ou indiretamente).

Ele também quer saber **qual** cidade abriria o vídeo: dentro do maior grupo, a de menor número (o Jimin disse
que é para ser justo; o J-Hope acha que é só para ter um critério).
`,

  statement: `
Existem \`n\` cidades (\`0\` a \`n − 1\`) e uma lista \`rails\` de ligações não direcionadas \`[a, b]\`.

Retorne \`[tamanho, menor_cidade]\`: o tamanho do **maior componente conexo** e a menor cidade dentro dele. Se
houver empate de tamanho entre componentes, escolha o componente que contém a cidade de **menor número**.
`,

  inputDescription: '`n`: número de cidades. `rails`: lista de pares `[a, b]`.',
  outputDescription: '`[tamanho do maior grupo, menor cidade desse grupo]`.',
  constraints: ['1 ≤ n ≤ 2 · 10⁴', '0 ≤ len(rails) ≤ 3 · 10⁴', '0 ≤ a, b < n, a ≠ b'],
  learningObjectives: [
    'Medir o tamanho de cada componente durante a exploração.',
    'Aplicar um desempate determinístico de forma natural (percorrendo os vértices em ordem).',
  ],

  examples: [
    { args: { n: 6, rails: [[0, 1], [2, 3], [3, 4]] }, output: [3, 2], explanation: 'Grupos: {0,1}, {2,3,4}, {5}. O maior tem 3 cidades e a menor é a 2.' },
    { args: { n: 4, rails: [[2, 3], [0, 1]] }, output: [2, 0], explanation: 'Dois grupos de tamanho 2; o empate fica com o que contém a cidade 0.' },
  ],

  hints: [
    'Igual a contar componentes, mas agora conte também **quantos vértices** cada exploração visitou.',
    'Se você iniciar as explorações percorrendo `s = 0, 1, 2, …`, o vértice inicial `s` já é a menor cidade daquele componente.',
    'Atualize a resposta só quando o tamanho for **estritamente maior**: assim o empate fica com o componente encontrado primeiro.',
  ],

  signature: {
    functionName: 'biggest_relay',
    params: [
      { name: 'n', type: 'int' },
      { name: 'rails', type: 'list[list[int]]' },
    ],
    returnType: 'list[int]',
  },

  solutionExplanation: `
Explorando a partir de cada vértice não visitado em ordem crescente, o vértice inicial é o menor do componente — e
o desempate sai de graça:

\`\`\`python
from collections import deque

def biggest_relay(n, rails):
    adj = [[] for _ in range(n)]
    for a, b in rails:
        adj[a].append(b); adj[b].append(a)
    seen = [False] * n
    best = [0, -1]
    for s in range(n):
        if seen[s]:
            continue
        seen[s] = True
        q, size = deque([s]), 0
        while q:
            u = q.popleft(); size += 1
            for v in adj[u]:
                if not seen[v]:
                    seen[v] = True; q.append(v)
        if size > best[0]:
            best = [size, s]
    return best
\`\`\`

**Complexidade:** O(n + m) de tempo e espaço.
`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(n + m)',
});
