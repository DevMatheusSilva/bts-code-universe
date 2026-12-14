import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 22,
  slug: 'botao-de-desfazer-do-jungkook',
  title: 'O Botão de Desfazer do Jungkook',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'stacks',
  secondaryTopics: ['simulation', 'strings'],
  mechanic: 'undo-redo-stacks',

  story: `
Jungkook instalou um app de treino com um recurso que ele ama: **desfazer** e **refazer**. Ele anota cada série
de flexões ("add 30"), mas às vezes registra errado — ou o Jimin pega o celular e soma 500 flexões "de brincadeira".
Aí entra o **undo**. Se ele se arrepende do undo, usa o **redo**.

O app segue a regra de qualquer editor de texto: depois de um undo, se ele registrar **uma série nova**, o
histórico de "refazer" é apagado — não dá mais para refazer o que foi desfeito antes. O Jungkook quer saber o
**total de flexões** registrado no fim do dia.
`,

  statement: `
Você recebe \`ops\`, uma lista de comandos em ordem:

- \`"add X"\`: registra uma série de \`X\` flexões (X inteiro positivo);
- \`"undo"\`: desfaz a série mais recente ainda ativa (se não houver, não faz nada);
- \`"redo"\`: refaz a série desfeita mais recentemente (se não houver, não faz nada).

Um \`"add"\` apaga todo o histórico de redo. Retorne o total de flexões das séries **ativas** no final.
`,

  inputDescription: '`ops`: lista de strings, cada uma `"add X"`, `"undo"` ou `"redo"`.',
  outputDescription: 'A soma das séries ativas depois de todos os comandos.',
  constraints: ['0 ≤ len(ops) ≤ 3 · 10⁴', '1 ≤ X ≤ 10⁴'],
  learningObjectives: [
    'Usar duas pilhas (feito/desfeito) para implementar undo/redo.',
    'Entender por que uma nova ação invalida o redo.',
    'Manter um total incremental em vez de somar tudo no fim.',
  ],

  examples: [
    { args: { ops: ['add 30', 'add 50', 'undo', 'add 20', 'redo'] }, output: 50, explanation: 'Ativas: 30, 50 → undo tira 50 → add 20 (e apaga o redo) → redo não tem o que refazer. Total 30 + 20 = 50.' },
    { args: { ops: ['add 10', 'undo', 'undo', 'redo', 'redo'] }, output: 10, explanation: 'O segundo undo e o segundo redo não têm efeito. O 10 volta com o primeiro redo.' },
    { args: { ops: ['undo', 'redo'] }, output: 0, explanation: 'Nada para desfazer ou refazer.' },
  ],

  hints: [
    'Mantenha uma pilha `done` com as séries ativas e outra `undone` com as desfeitas.',
    '`undo`: tire do topo de `done` e empilhe em `undone`. `redo`: o inverso.',
    '`add`: empilhe em `done` e **esvazie** `undone`. Guarde a soma num acumulador atualizado a cada operação.',
  ],

  signature: {
    functionName: 'total_pushups',
    params: [{ name: 'ops', type: 'list[str]' }],
    returnType: 'int',
  },

  solutionExplanation: `
Undo/redo é o exemplo clássico de **duas pilhas**: o último a ser feito é o primeiro a ser desfeito (LIFO).

\`\`\`python
def total_pushups(ops):
    done, undone = [], []
    total = 0
    for op in ops:
        if op == "undo":
            if done:
                x = done.pop(); undone.append(x); total -= x
        elif op == "redo":
            if undone:
                x = undone.pop(); done.append(x); total += x
        else:
            x = int(op.split()[1])
            done.append(x); total += x
            undone.clear()          # nova ação invalida o futuro
    return total
\`\`\`

Editores de texto, o Photoshop e o histórico de um navegador seguem exatamente essa lógica.

**Complexidade:** O(n) de tempo (cada série entra e sai de cada pilha poucas vezes; \`clear\` paga pelo que foi
empilhado), O(n) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
