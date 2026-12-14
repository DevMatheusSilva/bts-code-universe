import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 24,
  slug: 'playlist-invertida-do-v',
  title: 'A Playlist ao Contrário do V',
  level: 'hyyh',
  difficulty: 'easy',
  primaryTopic: 'linked-lists',
  secondaryTopics: ['loops'],
  mechanic: 'reverse-linked-list',

  story: `
O V montou uma playlist para a viagem de ônibus da turnê e decidiu, no meio da estrada, que a vibe certa é
**ouvir tudo de trás para frente** — do encerramento emocionante até a faixa de abertura. "É como ler um poema
começando pelo último verso", explicou, enquanto o Jungkook fingia entender.

O app de música guarda a playlist como uma **lista ligada**: cada faixa só sabe qual é a **próxima**. Não existe
"anterior". Para inverter a ordem, alguém precisa reapontar cada ligação — sem criar uma playlist nova do zero,
porque o celular do V está com 1% de memória livre (são fotos de paisagem).
`,

  statement: `
Você recebe \`head\`, o primeiro nó de uma lista ligada (ou \`None\` se a lista estiver vazia). Cada nó tem \`val\`
(o número da faixa) e \`next\`.

Inverta a lista **reapontando os \`next\`** e retorne o novo primeiro nó.

> 💡 Nos exemplos, uma lista ligada aparece como uma lista Python: \`[1, 2, 3]\` significa \`1 → 2 → 3 → None\`.
> A plataforma converte isso para nós \`ListNode\` antes de chamar sua função.
`,

  inputDescription: '`head`: primeiro nó da lista ligada de faixas (pode ser `None`).',
  outputDescription: 'O primeiro nó da lista invertida.',
  constraints: ['0 ≤ número de nós ≤ 3 · 10⁴', '1 ≤ val ≤ 10⁵'],
  learningObjectives: [
    'Percorrer uma lista ligada com um ponteiro.',
    'Reapontar ligações sem perder o resto da lista (guardar o `next` antes de mudar).',
    'Inverter em O(1) de memória extra.',
  ],

  examples: [
    { args: { head: [1, 2, 3, 4] }, output: [4, 3, 2, 1], explanation: 'A faixa 4 vira a primeira, e cada ligação passa a apontar para a faixa que vinha antes.' },
    { args: { head: [7] }, output: [7], explanation: 'Uma faixa só: invertida, continua igual.' },
    { args: { head: [] }, output: [], explanation: 'Playlist vazia continua vazia.' },
  ],

  hints: [
    'Você precisa de três referências: o nó anterior (`prev`, começa em `None`), o atual (`cur`) e o próximo.',
    'Antes de mudar `cur.next`, guarde-o: `nxt = cur.next`. Senão você perde o resto da lista.',
    'Depois faça `cur.next = prev`, avance `prev = cur` e `cur = nxt`. No fim, `prev` é a nova cabeça.',
  ],

  signature: {
    functionName: 'reverse_playlist',
    params: [{ name: 'head', type: 'Optional[ListNode]' }],
    returnType: 'Optional[ListNode]',
  },

  solutionExplanation: `
O padrão dos três ponteiros é o "olá mundo" das listas ligadas:

\`\`\`python
def reverse_playlist(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next      # 1. guarda o resto
        cur.next = prev     # 2. reaponta para trás
        prev, cur = cur, nxt  # 3. avança
    return prev
\`\`\`

A ordem importa: se você reapontar \`cur.next\` antes de guardar o próximo, perde o acesso ao resto da playlist.
A inversão acontece no lugar, sem criar nós novos.

**Complexidade:** O(n) de tempo e O(1) de espaço extra.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
