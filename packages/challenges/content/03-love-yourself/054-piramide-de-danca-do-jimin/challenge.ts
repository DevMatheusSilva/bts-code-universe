import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 54,
  slug: 'piramide-de-danca-do-jimin',
  title: 'A Formação Equilibrada do Jimin',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'binary-trees',
  secondaryTopics: ['recursion', 'dfs'],
  mechanic: 'is-height-balanced',

  story: `
O Jimin desenha as formações dos dançarinos como uma **árvore binária**: cada dançarino "puxa" até dois outros,
um à esquerda e um à direita, para formar o desenho no palco. Visualmente, ele exige **equilíbrio**: em
**todo** ponto da formação, o lado esquerdo e o lado direito não podem diferir em mais de **um nível** de
profundidade — senão a câmera aérea mostra um desenho torto.

O J-Hope montou uma formação nova às pressas. Antes do ensaio geral, o Jimin quer conferir se ela está
equilibrada.
`,

  statement: `
Você recebe \`root\`, a raiz de uma árvore binária. Ela é **balanceada em altura** se, para **todo** nó, as alturas
das subárvores esquerda e direita diferem em no máximo 1.

Retorne \`True\` se a árvore é balanceada e \`False\` caso contrário. A árvore vazia é balanceada.
`,

  inputDescription: '`root`: árvore binária em ordem de nível.',
  outputDescription: '`True` se balanceada em altura; `False` caso contrário.',
  constraints: ['0 ≤ número de nós ≤ 2 · 10⁴'],
  learningObjectives: [
    'Calcular uma propriedade de todos os nós numa só passada de baixo para cima.',
    'Evitar a solução O(n²) que recalcula alturas várias vezes.',
  ],

  examples: [
    { args: { root: [3, 9, 20, null, null, 15, 7] }, output: true, explanation: 'Na raiz, alturas 1 e 2 (diferença 1). Nos outros nós, também no máximo 1.' },
    { args: { root: [1, 2, 2, 3, 3, null, null, 4, 4] }, output: false, explanation: 'Na raiz, a esquerda tem altura 3 e a direita, 1.' },
    { args: { root: [1, 2, 2, 3, null, null, 3, 4, null, null, 4] }, output: false, explanation: 'Na raiz, os dois lados têm altura 3 — tudo certo ali. Mas no nó 2 da esquerda, o lado esquerdo tem altura 2 e o direito, 0.' },
  ],

  hints: [
    'Uma solução direta: para cada nó, calcule a altura das duas subárvores. Mas isso recalcula alturas muitas vezes (O(n²) em árvores em linha).',
    'Faça uma única função que devolve a **altura** da subárvore, ou um valor especial (como −1) se ela já estiver desequilibrada.',
    'A árvore pode ser profunda: considere percorrer em pós-ordem com uma pilha explícita, ou garanta que a recursão pare cedo ao achar um desequilíbrio.',
  ],

  signature: {
    functionName: 'is_balanced_formation',
    params: [{ name: 'root', type: 'Optional[TreeNode]' }],
    returnType: 'bool',
  },

  solutionExplanation: `
Calculamos as alturas de baixo para cima, e cada nó verifica a própria condição com as alturas dos filhos. Em
pós-ordem iterativa (sem risco de estourar a recursão):

\`\`\`python
def is_balanced_formation(root):
    height = {None: 0}
    stack = [(root, False)] if root else []
    while stack:
        node, ready = stack.pop()
        if ready:
            hl, hr = height[node.left], height[node.right]
            if abs(hl - hr) > 1:
                return False
            height[node] = 1 + max(hl, hr)
        else:
            stack.append((node, True))          # volta para ele depois dos filhos
            if node.left: stack.append((node.left, False))
            if node.right: stack.append((node.right, False))
    return True
\`\`\`

A versão recursiva com sentinela \`-1\` ("já está torto") é equivalente. O ponto central é que cada nó é processado
**uma vez**: O(n), em vez de recalcular alturas para cada nó.

**Complexidade:** O(n) de tempo e espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
