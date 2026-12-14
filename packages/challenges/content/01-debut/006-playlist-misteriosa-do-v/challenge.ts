import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 6,
  slug: 'playlist-misteriosa-do-v',
  title: 'A Playlist Misteriosa do V',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'strings',
  secondaryTopics: ['loops'],
  mechanic: 'run-length-encoding',

  story: `
V tem um hábito curioso: em vez de escrever o nome das músicas na playlist, ele **cantarola** a melodia e o
celular transcreve o som letra por letra. O resultado é algo como \`"mmmmhhhaaaaa"\` — lindo para ele, ilegível
para o resto do mundo. A playlist já ocupa metade da memória do celular.

O Jungkook, que entende de produção, sugeriu compactar: em vez de repetir a letra, escrever a letra seguida de
**quantas vezes ela se repete em sequência**. \`"mmmmhhhaaaaa"\` vira \`"m4h3a5"\`. O V aprovou, desde que cada
"humm" continue reconhecível.
`,

  statement: `
Você recebe uma string \`hum\` formada por letras minúsculas. Agrupe as letras **iguais e consecutivas** e
substitua cada grupo pela letra seguida do tamanho do grupo (em decimal).

Retorne a string compactada. Para \`hum\` vazia, retorne \`""\`.

Note que a mesma letra pode aparecer em grupos diferentes: \`"aaba"\` vira \`"a2b1a1"\`.
`,

  inputDescription: '`hum`: string de letras minúsculas (pode ser vazia).',
  outputDescription: 'A string compactada: para cada grupo de letras iguais consecutivas, a letra seguida do tamanho do grupo.',
  constraints: ['0 ≤ len(hum) ≤ 2 · 10⁴', '`hum` contém apenas letras de `a` a `z`.'],
  learningObjectives: [
    'Percorrer uma string comparando cada caractere com o anterior.',
    'Construir uma string de resultado de forma eficiente (lista + `join`).',
    'Lembrar de "fechar" o último grupo ao fim do laço.',
  ],

  examples: [
    { args: { hum: 'mmmmhhhaaaaa' }, output: 'm4h3a5', explanation: 'Quatro "m", três "h", cinco "a".' },
    { args: { hum: 'aaba' }, output: 'a2b1a1', explanation: 'O "a" aparece em dois grupos separados pelo "b"; cada grupo é contado à parte.' },
    { args: { hum: 'v' }, output: 'v1', explanation: 'Um único som: a letra e o número 1.' },
  ],

  hints: [
    'Percorra a string guardando a letra do grupo atual e quantas vezes ela já apareceu seguida.',
    'Quando a letra mudar, o grupo anterior terminou: registre "letra + contagem" e comece um grupo novo.',
    'Depois do laço, ainda falta registrar o último grupo. Monte o resultado numa lista e use `"".join(...)` no final.',
  ],

  signature: {
    functionName: 'compress_humming',
    params: [{ name: 'hum', type: 'str' }],
    returnType: 'str',
  },

  solutionExplanation: `
A técnica é a **codificação por comprimento de sequência** (run-length encoding), usada de verdade em formatos
de imagem e compressão simples.

\`\`\`python
def compress_humming(hum):
    if not hum:
        return ""
    parts = []
    current, count = hum[0], 1
    for ch in hum[1:]:
        if ch == current:
            count += 1
        else:
            parts.append(current + str(count))
            current, count = ch, 1
    parts.append(current + str(count))  # o último grupo
    return "".join(parts)
\`\`\`

Dois detalhes importantes: o grupo final só é registrado **depois** do laço, e o resultado é montado numa lista,
porque concatenar strings repetidamente com \`+=\` pode custar O(n²) em alguns cenários.

**Complexidade:** O(n) de tempo e O(n) de espaço para a resposta.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
