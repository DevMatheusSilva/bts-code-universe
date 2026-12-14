import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 48,
  slug: 'arquivo-de-bpm-do-suga',
  title: 'O Arquivo de Batidas do Suga',
  level: 'love-yourself',
  difficulty: 'easy',
  primaryTopic: 'bst',
  secondaryTopics: ['binary-trees'],
  mechanic: 'bst-search-path',

  story: `
O Suga guarda os beats que produziu numa **árvore binária de busca** ordenada pelo BPM: tudo à esquerda de um
beat é mais lento, tudo à direita é mais rápido. Assim, para achar um beat de certo BPM, ele começa na raiz e
vai descendo — esquerda se precisa de algo mais lento, direita se precisa de algo mais rápido.

O J-Hope pediu um beat de \`target\` BPM para uma coreografia nova. O Suga quer mostrar o **caminho** que
percorreu no arquivo (ele gosta de provar que é eficiente), mesmo que o beat não exista.
`,

  statement: `
Você recebe \`root\`, a raiz de uma **árvore binária de busca** com valores distintos (para todo nó, os valores
da subárvore esquerda são menores e os da direita, maiores), e \`target\`.

Partindo da raiz, desça como numa busca: pare ao encontrar \`target\`; vá para a esquerda se \`target\` for menor
que o nó atual e para a direita se for maior; pare se o filho necessário não existir.

Retorne a lista dos valores dos nós **visitados**, na ordem.
`,

  inputDescription: '`root`: BST (pode ser vazia). `target`: BPM procurado.',
  outputDescription: 'Os valores visitados da raiz até achar `target` ou até o filho necessário não existir.',
  constraints: ['0 ≤ número de nós ≤ 2 · 10⁴', 'Valores distintos entre 1 e 10⁶.'],
  learningObjectives: [
    'Usar a propriedade de ordenação da BST para descer só por um caminho.',
    'Perceber que o custo é a altura da árvore, e não o número de nós.',
  ],

  examples: [
    { args: { root: [90, 70, 120, 60, 80, null, 140], target: 80 }, output: [90, 70, 80], explanation: '80 < 90: esquerda. 80 > 70: direita. Achou o 80.' },
    { args: { root: [90, 70, 120, 60, 80, null, 140], target: 100 }, output: [90, 120], explanation: '100 > 90: direita. 100 < 120: esquerda — mas não há filho esquerdo. A busca termina.' },
  ],

  hints: [
    'Você não precisa olhar a árvore inteira: a cada nó, só um lado pode conter o alvo.',
    'Comece com `node = root` e um laço: registre `node.val`; se for o alvo, pare; senão, desça para o lado certo.',
    'O laço termina quando `node` vira `None`.',
  ],

  signature: {
    functionName: 'beat_search_path',
    params: [
      { name: 'root', type: 'Optional[TreeNode]' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'list[int]',
  },

  solutionExplanation: `
Numa BST, cada comparação **descarta uma subárvore inteira** — é a busca binária em forma de árvore:

\`\`\`python
def beat_search_path(root, target):
    path, node = [], root
    while node:
        path.append(node.val)
        if target == node.val:
            break
        node = node.left if target < node.val else node.right
    return path
\`\`\`

Numa BST balanceada isso custa O(log n); numa BST degenerada (uma "linha"), O(n). Por isso estruturas como
árvores AVL e rubro-negras se esforçam para manter a árvore balanceada.

**Complexidade:** O(h) de tempo, onde h é a altura; O(h) para o caminho retornado.
`,
  timeComplexity: 'O(h)',
  spaceComplexity: 'O(h)',
});
