import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 47,
  slug: 'foto-em-fileiras',
  title: 'A Foto Oficial em Fileiras',
  level: 'love-yourself',
  difficulty: 'easy',
  primaryTopic: 'tree-traversal',
  secondaryTopics: ['bfs', 'queues'],
  mechanic: 'tree-level-order',

  story: `
Para a foto oficial do aniversário de debut, o fotógrafo organizou o BTS e a equipe numa **formação em árvore**:
o RM, como líder, fica no topo; cada pessoa tem até duas pessoas "abaixo" dela na formação. Para imprimir a
legenda da foto, a revista precisa dos nomes **fileira por fileira**, da esquerda para a direita — primeiro o
topo, depois a segunda fileira, e assim por diante.

O Jin insiste que a fileira dele seja impressa por inteiro ("a câmera ama meu lado esquerdo e o direito também").
`,

  statement: `
Você recebe \`root\`, a raiz de uma árvore binária (cada nó guarda o número do crachá de uma pessoa). Retorne os
valores **nível por nível**: uma lista de listas, em que a lista \`i\` tem os valores do nível \`i\` da esquerda para
a direita.

Para a árvore vazia, retorne \`[]\`.
`,

  inputDescription: '`root`: árvore binária em ordem de nível com `null`.',
  outputDescription: 'Lista de fileiras; cada fileira é a lista de valores daquele nível, da esquerda para a direita.',
  constraints: ['0 ≤ número de nós ≤ 2 · 10⁴'],
  learningObjectives: [
    'Fazer busca em largura (BFS) numa árvore usando uma fila.',
    'Separar os níveis processando a fila "em lotes" do tamanho do nível atual.',
  ],

  examples: [
    { args: { root: [1, 2, 3, 4, null, 5, 6] }, output: [[1], [2, 3], [4, 5, 6]], explanation: 'Topo: 1. Segunda fileira: 2 e 3. Terceira: 4 (filho de 2), 5 e 6 (filhos de 3).' },
    { args: { root: [7] }, output: [[7]], explanation: 'Só uma pessoa na foto.' },
  ],

  hints: [
    'Use uma fila: tire uma pessoa da frente, coloque os filhos dela no fim.',
    'Para separar as fileiras, no começo de cada nível guarde `len(fila)`: é exatamente quantas pessoas existem nele.',
    'Também dá para manter a lista do nível atual e montar a do próximo nível a partir dos filhos.',
  ],

  signature: {
    functionName: 'photo_rows',
    params: [{ name: 'root', type: 'Optional[TreeNode]' }],
    returnType: 'list[list[int]]',
  },

  solutionExplanation: `
A busca em largura visita a árvore **por distância da raiz** — exatamente as fileiras da foto:

\`\`\`python
from collections import deque

def photo_rows(root):
    if root is None:
        return []
    rows, q = [], deque([root])
    while q:
        row = []
        for _ in range(len(q)):         # só as pessoas deste nível
            node = q.popleft()
            row.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        rows.append(row)
    return rows
\`\`\`

O truque do \`len(q)\` no início de cada nível separa as fileiras sem precisar guardar a profundidade de cada nó.

**Complexidade:** O(n) de tempo, O(largura máxima) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
