import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 68,
  slug: 'vista-do-palco',
  title: 'A Vista Lateral da Câmera do Jungkook',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'tree-traversal',
  secondaryTopics: ['bfs', 'binary-trees'],
  mechanic: 'tree-right-side-view',

  story: `
O Jungkook está gravando o "G.C.F." da formação final do show, mas a câmera dele está **na lateral direita** do
palco. A formação é uma árvore binária em níveis (o topo à frente, cada nível mais para o fundo), e de lado ele só
consegue ver **a pessoa mais à direita de cada nível** — as outras ficam escondidas atrás.

Antes de gravar, ele quer saber exatamente quem vai aparecer no vídeo, de cima para baixo, para conferir se o V
não vai ficar escondido (de novo).
`,

  statement: `
Você recebe \`root\`, a raiz de uma árvore binária. Retorne a lista de valores visíveis olhando a árvore **pelo lado
direito**: para cada nível, de cima para baixo, o valor do nó **mais à direita** daquele nível.
`,

  inputDescription: '`root`: árvore binária em ordem de nível.',
  outputDescription: 'O nó mais à direita de cada nível, de cima para baixo.',
  constraints: ['0 ≤ número de nós ≤ 2 · 10⁴'],
  learningObjectives: [
    'Adaptar a BFS por níveis para extrair um elemento específico de cada nível.',
    'Perceber que o nó mais à direita pode estar numa subárvore **esquerda**.',
  ],

  examples: [
    { args: { root: [1, 2, 3, null, 5, null, 4] }, output: [1, 3, 4], explanation: 'Nível 0: 1. Nível 1: 3. Nível 2: 4 (o 5 fica atrás).' },
    { args: { root: [1, 2, 3, 4] }, output: [1, 3, 4], explanation: 'No nível 2 só existe o 4, filho do 2 — ele aparece mesmo estando à esquerda.' },
  ],

  hints: [
    'Olhar só para os filhos da direita falha no exemplo 2.',
    'Faça a BFS por níveis do Desafio 47 e guarde o **último** nó de cada nível.',
    'Alternativa: DFS visitando a direita antes da esquerda; o primeiro nó visto em cada profundidade é o visível.',
  ],

  signature: {
    functionName: 'side_camera',
    params: [{ name: 'root', type: 'Optional[TreeNode]' }],
    returnType: 'list[int]',
  },

  solutionExplanation: `
Pela BFS, o último nó processado em cada nível é o mais à direita:

\`\`\`python
def side_camera(root):
    view, level = [], [root] if root else []
    while level:
        view.append(level[-1].val)
        level = [c for n in level for c in (n.left, n.right) if c]
    return view
\`\`\`

A versão DFS (direita primeiro, registrando a primeira visita em cada profundidade) também é O(n). O ponto
principal é não confundir "mais à direita do nível" com "filho direito".

**Complexidade:** O(n) de tempo, O(largura) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
