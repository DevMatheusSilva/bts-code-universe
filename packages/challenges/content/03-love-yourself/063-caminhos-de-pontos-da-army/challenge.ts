import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 63,
  slug: 'caminhos-de-pontos-da-army',
  title: 'Os Caminhos de Pontos do Jogo da ARMY',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'tree-traversal',
  secondaryTopics: ['dfs', 'recursion'],
  mechanic: 'root-to-leaf-paths-with-sum',

  story: `
No evento de fãs, o Jin inventou um jogo de tabuleiro em forma de **árvore**: você começa no topo e, a cada
rodada, escolhe descer pela esquerda ou pela direita, somando os pontos de cada casa (algumas casas tiram pontos —
"armadilhas do Jin"). O jogo termina numa casa **sem saída** (uma folha).

O prêmio, uma polaroid autografada, vai para quem terminar com **exatamente** \`target\` pontos. O V, juiz do jogo,
quer a lista de **todos os caminhos vencedores** para conferir as respostas.
`,

  statement: `
Você recebe \`root\`, a raiz de uma árvore binária de inteiros, e \`target\`. Retorne todos os caminhos **da raiz
até uma folha** cuja soma dos valores é \`target\`. Cada caminho é a lista de valores, da raiz até a folha.

Os caminhos devem aparecer na ordem em que as folhas aparecem da **esquerda para a direita**.
`,

  inputDescription: '`root`: árvore binária (pode ser vazia). `target`: soma desejada.',
  outputDescription: 'Lista de caminhos vencedores (cada um, uma lista de valores).',
  constraints: ['0 ≤ número de nós ≤ 5000', '−100 ≤ val ≤ 100', '−10⁵ ≤ target ≤ 10⁵'],
  learningObjectives: [
    'Fazer DFS mantendo o caminho atual e a soma acumulada.',
    'Aplicar o padrão "escolher, explorar, desfazer" (backtracking) com uma única lista.',
    'Distinguir folhas de nós com um só filho.',
  ],

  examples: [
    { args: { root: [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1], target: 22 }, output: [[5, 4, 11, 2], [5, 8, 4, 5]], explanation: '5+4+11+2 = 22 e 5+8+4+5 = 22. O caminho 5→4→11→7 soma 27.' },
    { args: { root: [1, 2], target: 1 }, output: [], explanation: 'O nó 1 não é folha (tem o filho 2), então o caminho [1] não conta.' },
  ],

  hints: [
    'Desça pela árvore carregando a soma até ali e uma lista com o caminho atual.',
    'Ao chegar numa **folha** (sem filhos), se a soma for `target`, salve uma **cópia** do caminho.',
    'Ao voltar de um nó, remova-o do caminho (`path.pop()`). Visite a esquerda antes da direita para manter a ordem pedida.',
  ],

  signature: {
    functionName: 'winning_paths',
    params: [
      { name: 'root', type: 'Optional[TreeNode]' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'list[list[int]]',
  },

  solutionExplanation: `
Uma DFS com **backtracking**: o mesmo \`path\` é reaproveitado, e cada nó se adiciona ao entrar e se remove ao
sair.

\`\`\`python
def winning_paths(root, target):
    out, path = [], []
    def dfs(node, total):
        if node is None:
            return
        path.append(node.val)
        total += node.val
        if node.left is None and node.right is None:
            if total == target:
                out.append(path[:])     # cópia! o path continua mudando
        else:
            dfs(node.left, total)
            dfs(node.right, total)
        path.pop()                      # desfaz a escolha
    dfs(root, 0)
    return out
\`\`\`

O \`path[:]\` é essencial: sem a cópia, todos os resultados apontariam para a mesma lista, que termina vazia. Como
há valores negativos, não dá para "podar" quando a soma passa do alvo.

**Complexidade:** O(n · h) de tempo no pior caso (copiar caminhos), O(h) de pilha.
`,
  timeComplexity: 'O(n·h)',
  spaceComplexity: 'O(h)',
});
