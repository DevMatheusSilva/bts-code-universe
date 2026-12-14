import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 42,
  slug: 'playlist-compartilhada',
  title: 'A Playlist Compartilhada dos Sete',
  level: 'hyyh',
  difficulty: 'easy',
  primaryTopic: 'linked-lists',
  secondaryTopics: ['two-pointers', 'sorting'],
  mechanic: 'merge-sorted-lists',

  story: `
Para a festa de fim de turnê, o Suga e o RM montaram playlists separadas, cada uma organizada pela **duração** das
músicas, da mais curta para a mais longa (o Suga é metódico; o RM copiou o método). Agora querem **juntar as duas**
numa playlist única, ainda ordenada por duração, para o DJ (o J-Hope, de óculos escuros dentro de casa).

O app guarda playlists como listas ligadas. O J-Hope quer a playlist combinada **reaproveitando as faixas** que
já existem — só reapontando as ligações, sem copiar nada.
`,

  statement: `
Você recebe \`a\` e \`b\`, os inícios de duas listas ligadas, cada uma **ordenada em ordem crescente** (podem estar
vazias). Junte as duas numa única lista ordenada, reaproveitando os nós, e retorne o início dela.

Em caso de empate de valores, o nó de \`a\` vem antes do de \`b\`.
`,

  inputDescription: '`a`, `b`: listas ligadas em ordem crescente (podem ser `None`).',
  outputDescription: 'O início da lista combinada, em ordem crescente.',
  constraints: ['0 ≤ tamanho de cada lista ≤ 1.5 · 10⁴', '1 ≤ val ≤ 10⁶'],
  learningObjectives: [
    'Intercalar duas sequências ordenadas com dois ponteiros.',
    'Usar um nó sentinela para construir a lista resultado sem casos especiais.',
  ],

  examples: [
    { args: { a: [120, 180, 240], b: [150, 180, 300] }, output: [120, 150, 180, 180, 240, 300], explanation: 'A cada passo entra a menor das duas cabeças; no empate (180), entra primeiro a de `a`.' },
    { args: { a: [], b: [200] }, output: [200], explanation: 'Uma lista vazia: o resultado é a outra.' },
    { args: { a: [], b: [] }, output: [], explanation: 'Duas vazias: vazia.' },
  ],

  hints: [
    'Compare as cabeças das duas listas: a menor é a próxima da playlist combinada.',
    'Use um nó sentinela `dummy` e um ponteiro `tail` para o fim da lista resultado. Ligue `tail.next` ao menor nó e avance.',
    'Quando uma lista acabar, ligue `tail.next` ao que sobrou da outra — ela já está ordenada.',
  ],

  signature: {
    functionName: 'merge_playlists',
    params: [
      { name: 'a', type: 'Optional[ListNode]' },
      { name: 'b', type: 'Optional[ListNode]' },
    ],
    returnType: 'Optional[ListNode]',
  },

  solutionExplanation: `
Intercalar duas listas ordenadas é a etapa central do **merge sort**:

\`\`\`python
def merge_playlists(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:          # <= mantém a antes de b no empate
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b              # o resto já está em ordem
    return dummy.next
\`\`\`

Nenhum nó é criado (só o sentinela): os nós existentes são reapontados. O \`<=\` garante a **estabilidade** pedida.

**Complexidade:** O(n + m) de tempo, O(1) de espaço extra.
`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(1)',
});
