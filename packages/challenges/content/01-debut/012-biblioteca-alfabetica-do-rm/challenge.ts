import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 12,
  slug: 'biblioteca-alfabetica-do-rm',
  title: 'A Biblioteca Alfabética do RM',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'sorting',
  secondaryTopics: ['strings'],
  mechanic: 'article-insensitive-sort',

  story: `
RM decidiu catalogar a biblioteca do dormitório como uma biblioteca de verdade. Ele aprendeu com uma bibliotecária
de Ilsan a regra de ouro: **artigos no começo do título não contam** na ordem alfabética. "The Little Prince" fica
no **L**, não no **T**. "O Pequeno Príncipe" fica no **P**.

O Jimin tentou ajudar ordenando "do jeito normal" e colocou metade dos livros no T e metade no O. O RM respirou
fundo, citou Nietzsche e pediu para alguém escrever um programa.
`,

  statement: `
Você recebe \`titles\`, uma lista de títulos. Ordene os títulos pela **chave de catálogo**, calculada assim:

1. converta o título para minúsculas;
2. se ele começar com um destes artigos **seguido de um espaço** — \`the\`, \`a\`, \`an\`, \`o\`, \`os\`, \`as\` —,
   remova esse artigo e o espaço (só o primeiro artigo, uma vez).

Ordene pela chave em ordem crescente. Se duas chaves forem iguais, mantenha a **ordem original** entre esses
títulos. Retorne os títulos **originais** (sem alterar maiúsculas nem remover artigos), na nova ordem.
`,

  inputDescription: '`titles`: lista de strings com letras, espaços e pontuação simples.',
  outputDescription: 'Os mesmos títulos, ordenados pela chave de catálogo (empates mantêm a ordem original).',
  constraints: ['0 ≤ len(titles) ≤ 10⁴', '1 ≤ len(titles[i]) ≤ 60'],
  learningObjectives: [
    'Escrever uma função-chave que transforma o elemento antes de comparar.',
    'Usar a estabilidade da ordenação para preservar a ordem dos empates.',
    'Manipular prefixos de strings com cuidado (artigo precisa ser uma palavra inteira).',
  ],

  examples: [
    {
      args: { titles: ['The Little Prince', 'Demian', 'O Alquimista', 'An Echo'] },
      output: ['O Alquimista', 'Demian', 'An Echo', 'The Little Prince'],
      explanation: 'Chaves: "little prince", "demian", "alquimista", "echo". Em ordem: alquimista, demian, echo, little prince.',
    },
    {
      args: { titles: ['Ostras', 'Asas', 'O Sol'] },
      output: ['Asas', 'Ostras', 'O Sol'],
      explanation: '"Ostras" e "Asas" não começam com artigo + espaço, então as chaves são "ostras" e "asas". "O Sol" vira "sol".',
    },
    {
      args: { titles: ['the Moon', 'A moon'] },
      output: ['the Moon', 'A moon'],
      explanation: 'As duas chaves são "moon": empate, então fica a ordem original.',
    },
  ],

  hints: [
    'Escreva uma função `catalog_key(title)` e use `sorted(titles, key=catalog_key)`.',
    'Para tirar o artigo: deixe em minúsculas, separe a primeira palavra com `split(" ", 1)` e veja se ela está no conjunto de artigos.',
    'Cuidado: "Ostras" começa com "os", mas não é o artigo "os" seguido de espaço. E `sorted` é estável: empates mantêm a ordem original.',
  ],

  signature: {
    functionName: 'catalog_order',
    params: [{ name: 'titles', type: 'list[str]' }],
    returnType: 'list[str]',
  },

  solutionExplanation: `
O truque é separar **o que se compara** do **que se devolve**. A função-chave calcula a versão "de catálogo" do
título, mas \`sorted\` devolve os elementos originais:

\`\`\`python
ARTICLES = {"the", "a", "an", "o", "os", "as"}

def catalog_key(title):
    low = title.lower()
    parts = low.split(" ", 1)
    if len(parts) == 2 and parts[0] in ARTICLES:
        return parts[1]
    return low

def catalog_order(titles):
    return sorted(titles, key=catalog_key)
\`\`\`

Usar \`split(" ", 1)\` garante que o artigo seja uma palavra inteira ("Ostras" não perde o "os"). E como a
ordenação do Python é **estável**, títulos com a mesma chave mantêm a ordem em que chegaram.

**Complexidade:** O(n log n · L), onde L é o tamanho dos títulos.
`,
  timeComplexity: 'O(n log n · L)',
  spaceComplexity: 'O(n · L)',
});
