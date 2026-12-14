import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 65,
  slug: 'estante-verificada-do-rm',
  title: 'A Auditoria do Catálogo do RM',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'bst',
  secondaryTopics: ['tree-traversal'],
  mechanic: 'validate-bst',

  story: `
O catálogo digital da biblioteca do RM é uma **árvore binária de busca** por código do livro. Só que o Jungkook,
tentando ajudar, inseriu alguns livros "no olho". O RM desconfia que a árvore não respeita mais a regra: **todos**
os códigos à esquerda de um livro devem ser menores, e **todos** à direita, maiores — não só os filhos diretos,
mas a subárvore inteira.

Antes de confiar nas buscas do catálogo, o RM quer uma auditoria completa.
`,

  statement: `
Você recebe \`root\`, a raiz de uma árvore binária. Retorne \`True\` se ela é uma **árvore binária de busca
válida**:

- todos os valores da subárvore esquerda de um nó são **estritamente menores** que o valor do nó;
- todos os valores da subárvore direita são **estritamente maiores**;
- as duas subárvores também são BSTs válidas.

A árvore vazia é válida.
`,

  inputDescription: '`root`: árvore binária em ordem de nível.',
  outputDescription: '`True` se é uma BST válida; `False` caso contrário.',
  constraints: ['0 ≤ número de nós ≤ 2 · 10⁴', '−10⁹ ≤ val ≤ 10⁹'],
  learningObjectives: [
    'Perceber que comparar só pai e filhos não basta.',
    'Propagar limites (mínimo e máximo permitidos) pela árvore, ou usar o percurso em ordem.',
  ],

  examples: [
    { args: { root: [20, 10, 30] }, output: true, explanation: '10 < 20 < 30.' },
    { args: { root: [20, 10, 30, null, null, 15, 40] }, output: false, explanation: 'O 15 é filho esquerdo do 30 (ok localmente), mas está na subárvore direita do 20 e é menor que 20.' },
    { args: { root: [5, 5] }, output: false, explanation: 'Valores repetidos violam a desigualdade estrita.' },
  ],

  hints: [
    'O erro clássico é verificar só `left.val < node.val < right.val`. O exemplo 2 passa nesse teste e mesmo assim é inválido.',
    'Cada nó tem um intervalo permitido `(lo, hi)`. Ao descer para a esquerda, o novo `hi` é o valor do nó; para a direita, o novo `lo`.',
    'Alternativa elegante: o percurso **em ordem** (esquerda, nó, direita) de uma BST é estritamente crescente.',
  ],

  signature: {
    functionName: 'is_valid_catalog',
    params: [{ name: 'root', type: 'Optional[TreeNode]' }],
    returnType: 'bool',
  },

  solutionExplanation: `
Propague o intervalo permitido de cada nó (aqui com pilha explícita, para árvores profundas):

\`\`\`python
def is_valid_catalog(root):
    stack = [(root, float("-inf"), float("inf"))]
    while stack:
        node, lo, hi = stack.pop()
        if node is None:
            continue
        if not (lo < node.val < hi):
            return False
        stack.append((node.left, lo, node.val))
        stack.append((node.right, node.val, hi))
    return True
\`\`\`

O limite de um nó vem de **todos** os ancestrais em que a busca "virou": por isso olhar só o pai não basta. A
outra solução — percurso em ordem estritamente crescente — usa a mesma ideia de outro ângulo.

**Complexidade:** O(n) de tempo, O(h) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
});
