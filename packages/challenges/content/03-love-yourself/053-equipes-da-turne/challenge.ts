import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 53,
  slug: 'equipes-da-turne',
  title: 'O Organograma da Turnê',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'tree-traversal',
  secondaryTopics: ['graphs'],
  mechanic: 'subtree-sizes-from-parent-array',

  story: `
A turnê mundial tem uma equipe enorme, organizada como uma árvore: o diretor geral (pessoa \`0\`) no topo, e cada
outra pessoa tem exatamente **um chefe direto**. Para dividir os bônus de fim de turnê, o RM precisa saber, para
cada pessoa, **quantas pessoas estão sob a responsabilidade dela** — incluindo ela mesma e todos os subordinados,
diretos ou indiretos.

O Jin fez a conta só para a equipe de figurino e já ficou com dor de cabeça. São milhares de pessoas: precisa ser
automático.
`,

  statement: `
Você recebe \`boss\`, uma lista de tamanho \`n\` em que \`boss[i]\` é o chefe direto da pessoa \`i\` e
\`boss[0] == -1\` (a pessoa 0 é a raiz). A estrutura é uma árvore (sem ciclos; todos alcançam a raiz).

Retorne uma lista \`size\` de tamanho \`n\` em que \`size[i]\` é o número de pessoas na **subárvore** de \`i\`
(ela mesma incluída).
`,

  inputDescription: '`boss`: lista de chefes, com `boss[0] == -1`.',
  outputDescription: 'O tamanho da subárvore de cada pessoa.',
  constraints: ['1 ≤ n ≤ 3 · 10⁴', 'A árvore pode ter profundidade até n (uma corrente).'],
  learningObjectives: [
    'Converter a representação "vetor de pais" em lista de filhos.',
    'Calcular valores de baixo para cima (pós-ordem) sem estourar a pilha de recursão.',
  ],

  examples: [
    { args: { boss: [-1, 0, 0, 1, 1, 2] }, output: [6, 3, 2, 1, 1, 1], explanation: 'A pessoa 1 chefia 3 e 4 (3 pessoas com ela); a 2 chefia 5 (2 pessoas); a 0 é responsável por todos.' },
    { args: { boss: [-1, 0, 1, 2] }, output: [4, 3, 2, 1], explanation: 'Uma corrente de comando: cada um tem só um subordinado direto.' },
  ],

  hints: [
    'O tamanho da subárvore de `v` é 1 + a soma dos tamanhos das subárvores dos filhos de `v`. Os filhos precisam ser calculados antes do pai.',
    'Construa `children[b].append(i)`. Uma BFS a partir da raiz dá uma ordem em que todo pai aparece antes dos filhos.',
    'Percorra essa ordem **de trás para frente**, somando o tamanho de cada pessoa no do chefe dela. Assim você evita recursão profunda (a árvore pode ser uma corrente de 30 000).',
  ],

  signature: {
    functionName: 'team_sizes',
    params: [{ name: 'boss', type: 'list[int]' }],
    returnType: 'list[int]',
  },

  solutionExplanation: `
Precisamos processar cada nó **depois** de todos os seus descendentes. A ordem BFS (pai antes do filho), invertida,
garante exatamente isso:

\`\`\`python
def team_sizes(boss):
    n = len(boss)
    children = [[] for _ in range(n)]
    for i in range(1, n):
        children[boss[i]].append(i)
    order = [0]
    for v in order:                 # BFS: a lista cresce enquanto é percorrida
        order.extend(children[v])
    size = [1] * n
    for v in reversed(order):
        if boss[v] != -1:
            size[boss[v]] += size[v]
    return size
\`\`\`

A versão recursiva (pós-ordem) é mais direta, mas uma árvore em corrente com 30 000 níveis passa do limite de
recursão. Transformar a recursão numa **ordem de processamento** é uma técnica que você vai usar muito.

**Complexidade:** O(n) de tempo e espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
