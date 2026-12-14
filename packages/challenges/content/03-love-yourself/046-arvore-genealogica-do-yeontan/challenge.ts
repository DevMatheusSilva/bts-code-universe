import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 46,
  slug: 'arvore-genealogica-do-yeontan',
  title: 'A Árvore Genealógica do Yeontan',
  level: 'love-yourself',
  difficulty: 'easy',
  primaryTopic: 'binary-trees',
  secondaryTopics: ['recursion', 'dfs'],
  mechanic: 'tree-max-depth',

  story: `
O V decidiu montar a **árvore genealógica** do Yeontan para um álbum de fotos — cada cachorro da família tem
registrados no máximo dois filhotes "favoritos" (o esquerdo e o direito, segundo o V, que leva isso muito a
sério). O Yeontan está na raiz, claro.

Para o layout do álbum, o designer precisa saber quantas **gerações** a árvore tem: o caminho mais longo da raiz
até um cachorro sem filhotes. O Jungkook tentou contar no dedo e se perdeu na terceira geração de poodles.
`,

  statement: `
Você recebe \`root\`, a raiz de uma árvore binária (cada nó guarda um número de identificação do cachorro).
Retorne a **profundidade máxima**: o número de nós no caminho mais longo da raiz até uma folha.

A árvore vazia tem profundidade \`0\`; uma árvore só com a raiz tem profundidade \`1\`.
`,

  inputDescription: '`root`: árvore binária (pode ser vazia), dada em ordem de nível com `null` para filhos ausentes.',
  outputDescription: 'O número de gerações (nós no caminho mais longo raiz → folha).',
  constraints: ['0 ≤ número de nós ≤ 2 · 10⁴', 'A profundidade pode chegar a 2 · 10⁴ (árvore em "linha").'],
  learningObjectives: [
    'Definir uma medida de árvore recursivamente: 1 + o máximo das subárvores.',
    'Resolver o mesmo problema sem recursão (BFS por níveis), útil em árvores muito profundas.',
  ],

  examples: [
    { args: { root: [3, 9, 20, null, null, 15, 7] }, output: 3, explanation: 'O caminho 3 → 20 → 15 tem 3 gerações.' },
    { args: { root: [1, null, 2] }, output: 2, explanation: 'A raiz tem só um filhote à direita.' },
    { args: { root: [] }, output: 0, explanation: 'Árvore vazia: nenhuma geração.' },
  ],

  hints: [
    'A profundidade de uma árvore é 1 (a raiz) + a profundidade da **maior** das duas subárvores.',
    'Caso base: `None` tem profundidade 0.',
    'Árvores muito "esticadas" podem estourar a pilha de recursão. Alternativa: BFS nível por nível, contando quantos níveis existem.',
  ],

  signature: {
    functionName: 'generations',
    params: [{ name: 'root', type: 'Optional[TreeNode]' }],
    returnType: 'int',
  },

  solutionExplanation: `
A definição recursiva é quase a própria resposta:

\`\`\`python
def generations(root):
    if root is None:
        return 0
    return 1 + max(generations(root.left), generations(root.right))
\`\`\`

Para árvores com milhares de níveis, uma versão **iterativa** por níveis (BFS) evita a pilha de recursão:

\`\`\`python
def generations(root):
    level, depth = [root] if root else [], 0
    while level:
        depth += 1
        level = [c for n in level for c in (n.left, n.right) if c]
    return depth
\`\`\`

Cada nó é visitado uma vez.

**Complexidade:** O(n) de tempo; O(h) de pilha (recursiva) ou O(largura) (BFS).
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
});
