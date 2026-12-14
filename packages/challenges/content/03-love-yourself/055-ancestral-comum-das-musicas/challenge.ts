import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 55,
  slug: 'ancestral-comum-das-musicas',
  title: 'A Pasta em Comum do Suga',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'bst',
  secondaryTopics: ['binary-trees'],
  mechanic: 'bst-lowest-common-ancestor',

  story: `
Lembra do arquivo de beats do Suga, organizado numa árvore binária de busca por BPM? Agora o RM quer juntar
dois beats — um de \`a\` BPM e outro de \`b\` BPM — numa mixagem, e precisa salvá-la na pasta **mais específica**
que contém os dois: o nó mais fundo da árvore que tem ambos na sua subárvore (um beat conta como estando na
própria subárvore).

O Suga diz que não é preciso procurar os dois beats separadamente: a ordenação da BST indica o caminho.
`,

  statement: `
Você recebe \`root\`, a raiz de uma **BST** com valores distintos, e dois valores \`a\` e \`b\` que **existem** na
árvore. Retorne o valor do **menor ancestral comum** (LCA) de \`a\` e \`b\`: o nó mais profundo que tem os dois na
sua subárvore. Um nó é ancestral de si mesmo.
`,

  inputDescription: '`root`: BST não vazia. `a`, `b`: valores presentes na árvore (podem ser iguais).',
  outputDescription: 'O valor do menor ancestral comum.',
  constraints: ['1 ≤ número de nós ≤ 2 · 10⁴', 'Valores distintos entre 1 e 10⁶.'],
  learningObjectives: [
    'Usar a ordenação da BST para achar o ponto em que os caminhos de dois valores se separam.',
    'Resolver em O(h) sem armazenar os caminhos.',
  ],

  examples: [
    { args: { root: [90, 70, 120, 60, 80, 100, 140], a: 60, b: 80 }, output: 70, explanation: '60 e 80 estão à esquerda de 90; em 70, um vai para a esquerda e o outro para a direita.' },
    { args: { root: [90, 70, 120, 60, 80, 100, 140], a: 70, b: 80 }, output: 70, explanation: 'O próprio 70 é ancestral do 80 (e de si mesmo).' },
    { args: { root: [90, 70, 120, 60, 80, 100, 140], a: 60, b: 140 }, output: 90, explanation: 'Os dois se separam logo na raiz.' },
  ],

  hints: [
    'Se `a` e `b` forem ambos menores que o nó atual, o LCA está à esquerda. Se ambos forem maiores, está à direita.',
    'Caso contrário — um de cada lado, ou um deles é o próprio nó —, você achou o ponto de separação.',
    'Um laço simples, descendo da raiz, resolve.',
  ],

  signature: {
    functionName: 'shared_folder',
    params: [
      { name: 'root', type: 'TreeNode' },
      { name: 'a', type: 'int' },
      { name: 'b', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Numa BST, os caminhos de busca de \`a\` e \`b\` são iguais até o primeiro nó em que eles "discordam" sobre o lado.
Esse nó é o LCA:

\`\`\`python
def shared_folder(root, a, b):
    lo, hi = min(a, b), max(a, b)
    node = root
    while True:
        if hi < node.val:
            node = node.left
        elif lo > node.val:
            node = node.right
        else:
            return node.val
\`\`\`

Em árvores binárias **sem** ordenação, o LCA exige explorar as duas subárvores (O(n)). Aqui a BST nos deixa
percorrer **um único caminho**.

**Complexidade:** O(h) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(h)',
  spaceComplexity: 'O(1)',
});
