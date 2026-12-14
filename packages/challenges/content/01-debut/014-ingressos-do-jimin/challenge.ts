import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 14,
  slug: 'ingressos-do-jimin',
  title: 'A Bilheteria do Jimin',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'hash-maps',
  secondaryTopics: ['simulation', 'conditionals'],
  mechanic: 'capacity-tracking',

  story: `
Num programa de variedades, o Jimin precisa comandar a **bilheteria** de um show beneficente por uma hora. Cada
setor do estádio tem uma capacidade (\`"pista"\`, \`"cadeira-a"\`, \`"camarote"\`…), e os pedidos chegam um a um:
"quero 3 lugares na pista", "quero 1 no camarote".

A regra do produtor: um pedido só é aceito **inteiro** — se não couber, é recusado sem vender nada (o Jimin
ficou com pena, mas regra é regra). O programa quer mostrar na tela, ao vivo, **a ordem em que os setores
esgotaram**. O Jin já está preparando o "ESGOTADO!" com voz de locutor.
`,

  statement: `
Você recebe:

- \`capacity\`: dicionário \`{setor: lugares}\` com a capacidade inicial de cada setor;
- \`sections\` e \`amounts\`: listas do mesmo tamanho; o pedido \`i\` quer \`amounts[i]\` lugares no setor \`sections[i]\`.

Processe os pedidos em ordem. Um pedido é **aceito** se o setor existe e tem pelo menos \`amounts[i]\` lugares
restantes; nesse caso, os lugares são descontados. Caso contrário, é recusado e nada muda.

Retorne a lista de setores na **ordem em que ficaram com 0 lugares** por causa de um pedido aceito. Setores que
já começam com capacidade 0 não entram na lista.
`,

  inputDescription: '`capacity`: dicionário setor → lugares. `sections`: setor de cada pedido. `amounts`: lugares de cada pedido.',
  outputDescription: 'Os setores na ordem em que esgotaram.',
  constraints: ['1 ≤ len(capacity) ≤ 100', '0 ≤ capacity[s] ≤ 10⁶', '0 ≤ len(sections) == len(amounts) ≤ 2 · 10⁴', '1 ≤ amounts[i] ≤ 10⁴', 'Um setor de um pedido pode não existir em `capacity`.'],
  learningObjectives: [
    'Usar um dicionário como estado mutável de uma simulação.',
    'Verificar a existência de uma chave antes de usá-la.',
    'Registrar eventos na ordem em que acontecem.',
  ],

  examples: [
    {
      args: { capacity: { pista: 5, camarote: 2 }, sections: ['pista', 'camarote', 'pista', 'camarote', 'pista'], amounts: [3, 2, 3, 1, 2] },
      output: ['camarote', 'pista'],
      explanation: 'Pista 5→2. Camarote 2→0 (esgotou!). Pista pede 3 com 2 restantes: recusado. Camarote pede 1 com 0: recusado. Pista pede 2: 2→0 (esgotou!).',
    },
    {
      args: { capacity: { 'cadeira-a': 10 }, sections: ['vip', 'cadeira-a'], amounts: [1, 4] },
      output: [],
      explanation: 'O setor "vip" não existe (recusado) e a cadeira A não esgotou.',
    },
  ],

  hints: [
    'Copie `capacity` para um dicionário de "restantes" e altere a cópia conforme os pedidos.',
    'Para cada pedido: o setor existe? Tem lugares suficientes? Só então desconte.',
    'Se depois de descontar o setor ficar com 0, adicione-o ao resultado. Como só pedidos aceitos descontam, cada setor entra no máximo uma vez.',
  ],

  signature: {
    functionName: 'sold_out_order',
    params: [
      { name: 'capacity', type: 'dict[str, int]' },
      { name: 'sections', type: 'list[str]' },
      { name: 'amounts', type: 'list[int]' },
    ],
    returnType: 'list[str]',
  },

  solutionExplanation: `
É uma **simulação** com estado: um dicionário guarda quantos lugares restam por setor, e cada pedido consulta e
atualiza esse estado em O(1).

\`\`\`python
def sold_out_order(capacity, sections, amounts):
    left = dict(capacity)
    order = []
    for section, amount in zip(sections, amounts):
        if section in left and left[section] >= amount:
            left[section] -= amount
            if left[section] == 0:
                order.append(section)
    return order
\`\`\`

Como \`amount ≥ 1\`, um setor com 0 lugares nunca aceita outro pedido — então ninguém "esgota duas vezes".
Copiar o dicionário (\`dict(capacity)\`) evita alterar a entrada de quem chamou a função.

**Complexidade:** O(n) de tempo, O(k) de espaço (k = número de setores).
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(k)',
});
