import type { LevelSlug } from '@bts/shared';

/**
 * Catálogo de tópicos. `introducedIn` é o nível em que o tópico passa a ser permitido:
 * o validador recusa desafios que usem um tópico antes de ele ser introduzido (PRD §9.2, item 8).
 */
export const TOPICS = {
  arrays: { label: 'Arrays', introducedIn: 'debut' },
  strings: { label: 'Strings', introducedIn: 'debut' },
  'hash-maps': { label: 'Hash Maps', introducedIn: 'debut' },
  'hash-sets': { label: 'Hash Sets', introducedIn: 'debut' },
  loops: { label: 'Laços', introducedIn: 'debut' },
  conditionals: { label: 'Condicionais', introducedIn: 'debut' },
  'frequency-counting': { label: 'Contagem de frequência', introducedIn: 'debut' },
  sorting: { label: 'Ordenação', introducedIn: 'debut' },
  'two-pointers': { label: 'Dois ponteiros', introducedIn: 'debut' },
  'linear-search': { label: 'Busca linear', introducedIn: 'debut' },
  math: { label: 'Matemática', introducedIn: 'debut' },
  'prefix-sums': { label: 'Somas de prefixo', introducedIn: 'debut' },
  simulation: { label: 'Simulação', introducedIn: 'debut' },
  complexity: { label: 'Análise de complexidade', introducedIn: 'debut' },

  'linked-lists': { label: 'Listas ligadas', introducedIn: 'hyyh' },
  stacks: { label: 'Pilhas', introducedIn: 'hyyh' },
  queues: { label: 'Filas', introducedIn: 'hyyh' },
  'binary-search': { label: 'Busca binária', introducedIn: 'hyyh' },
  recursion: { label: 'Recursão', introducedIn: 'hyyh' },
  'tree-basics': { label: 'Noções de árvores', introducedIn: 'hyyh' },

  'binary-trees': { label: 'Árvores binárias', introducedIn: 'love-yourself' },
  bst: { label: 'Árvores binárias de busca', introducedIn: 'love-yourself' },
  'tree-traversal': { label: 'Percurso em árvores', introducedIn: 'love-yourself' },
  heaps: { label: 'Heaps / filas de prioridade', introducedIn: 'love-yourself' },
  graphs: { label: 'Grafos', introducedIn: 'love-yourself' },
  bfs: { label: 'BFS', introducedIn: 'love-yourself' },
  dfs: { label: 'DFS', introducedIn: 'love-yourself' },
  grids: { label: 'Grades (matrizes)', introducedIn: 'love-yourself' },

  'dynamic-programming': { label: 'Programação dinâmica', introducedIn: 'map-of-the-soul' },
  greedy: { label: 'Algoritmos gulosos', introducedIn: 'map-of-the-soul' },
  backtracking: { label: 'Backtracking', introducedIn: 'map-of-the-soul' },
  'sliding-window': { label: 'Janela deslizante', introducedIn: 'map-of-the-soul' },
  intervals: { label: 'Intervalos', introducedIn: 'map-of-the-soul' },
  'topological-sort': { label: 'Ordenação topológica', introducedIn: 'map-of-the-soul' },
  'shortest-paths': { label: 'Caminhos mínimos', introducedIn: 'map-of-the-soul' },
  'union-find': { label: 'Union-Find', introducedIn: 'map-of-the-soul' },

  'advanced-dp': { label: 'Programação dinâmica avançada', introducedIn: 'bts-legend' },
  'graph-optimization': { label: 'Otimização em grafos', introducedIn: 'bts-legend' },
  combinatorics: { label: 'Combinatória', introducedIn: 'bts-legend' },
  bitmasks: { label: 'Máscaras de bits', introducedIn: 'bts-legend' },
  'mixed-algorithms': { label: 'Algoritmos combinados', introducedIn: 'bts-legend' },
} as const satisfies Record<string, { label: string; introducedIn: LevelSlug }>;

export type TopicId = keyof typeof TOPICS;
export const TOPIC_IDS = Object.keys(TOPICS) as TopicId[];

export function isTopicId(id: string): id is TopicId {
  return Object.hasOwn(TOPICS, id);
}
