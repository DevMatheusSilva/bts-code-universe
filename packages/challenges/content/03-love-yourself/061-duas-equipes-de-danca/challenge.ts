import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 61,
  slug: 'duas-equipes-de-danca',
  title: 'As Duas Equipes do Dance Battle',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'graphs',
  secondaryTopics: ['bfs'],
  mechanic: 'bipartite-check',

  story: `
Para o programa de variedades, os dançarinos de apoio vão se dividir em **duas equipes** para um *dance battle*:
a do J-Hope e a do Jimin. A produção tem uma lista de **rivalidades amigáveis**: pares de dançarinos que *precisam*
ficar em equipes diferentes (senão um copia o passo do outro).

O diretor quer saber se é possível dividir todo mundo respeitando **todas** as rivalidades. O Jungkook, que vai
apresentar o programa, já ensaiou a frase "temos um problema" — torcendo para não precisar dela.
`,

  statement: `
Existem \`n\` dançarinos (\`0\` a \`n − 1\`) e uma lista \`rivals\` de pares \`[a, b]\` que devem ficar em equipes
diferentes. Retorne \`True\` se for possível dividir os dançarinos em **duas equipes** respeitando todos os pares
(ou seja, se o grafo é **bipartido**), e \`False\` caso contrário.

Dançarinos sem rivalidade podem ficar em qualquer equipe.
`,

  inputDescription: '`n`: número de dançarinos. `rivals`: pares `[a, b]` (não direcionados, `a ≠ b`).',
  outputDescription: '`True` se a divisão é possível; `False` caso contrário.',
  constraints: ['1 ≤ n ≤ 2 · 10⁴', '0 ≤ len(rivals) ≤ 3 · 10⁴'],
  learningObjectives: [
    'Colorir um grafo com duas cores via BFS, alternando a cor a cada nível.',
    'Lembrar de tratar grafos desconexos (iniciar uma BFS em cada componente).',
    'Reconhecer que um ciclo de tamanho ímpar impede a divisão.',
  ],

  examples: [
    { args: { n: 4, rivals: [[0, 1], [1, 2], [2, 3], [3, 0]] }, output: true, explanation: 'Equipe A: {0, 2}; equipe B: {1, 3}.' },
    { args: { n: 3, rivals: [[0, 1], [1, 2], [2, 0]] }, output: false, explanation: 'Um triângulo de rivalidades: dois deles inevitavelmente ficam juntos.' },
  ],

  hints: [
    'Escolha a equipe de um dançarino; todos os rivais dele vão para a outra equipe; os rivais dos rivais, de volta para a primeira…',
    'Faça uma BFS atribuindo `cor[v] = 1 − cor[u]`. Se encontrar um vizinho já colorido com a **mesma** cor de `u`, é impossível.',
    'O grafo pode ter várias partes desconectadas: repita a BFS a partir de cada dançarino ainda sem cor.',
  ],

  signature: {
    functionName: 'can_split_teams',
    params: [
      { name: 'n', type: 'int' },
      { name: 'rivals', type: 'list[list[int]]' },
    ],
    returnType: 'bool',
  },

  solutionExplanation: `
Um grafo é bipartido se e só se dá para colori-lo com duas cores sem vizinhos iguais. A BFS colore camada por
camada:

\`\`\`python
from collections import deque

def can_split_teams(n, rivals):
    adj = [[] for _ in range(n)]
    for a, b in rivals:
        adj[a].append(b); adj[b].append(a)
    color = [-1] * n
    for s in range(n):
        if color[s] != -1:
            continue
        color[s] = 0
        q = deque([s])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if color[v] == -1:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return False
    return True
\`\`\`

Um conflito aparece exatamente quando existe um **ciclo ímpar**: dar a volta nele troca de cor um número ímpar de
vezes e chega com a cor errada.

**Complexidade:** O(n + m) de tempo e espaço.
`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(n + m)',
});
