import type { AchievementCriteria } from './achievement-rules';

const TREE_TOPICS = ['tree-basics', 'binary-trees', 'bst', 'tree-traversal'];
const GRAPH_TOPICS = ['graphs', 'bfs', 'dfs', 'topological-sort', 'shortest-paths', 'union-find', 'graph-optimization'];
const DP_TOPICS = ['dynamic-programming', 'advanced-dp'];

export interface AchievementDefinition {
  slug: string;
  name: string;
  description: string;
  icon: string;
  criteria: AchievementCriteria;
}

/**
 * Catálogo de conquistas (PRD §11). Editar aqui e rodar o seed atualiza o banco; os critérios são
 * validados e reavaliados para a aprendiz (conquistas novas valem retroativamente).
 */
export const ACHIEVEMENT_CATALOG: AchievementDefinition[] = [
  { slug: 'first-purple-note', name: 'Primeira Nota Roxa', description: 'Conclua seu primeiro desafio.', icon: 'music', criteria: { type: 'completed_count', count: 1 } },
  { slug: 'army-beginner', name: 'ARMY Iniciante', description: 'Conclua 5 desafios.', icon: 'sparkles', criteria: { type: 'completed_count', count: 5 } },
  { slug: 'purple-heart', name: 'Coração Roxo', description: 'Conclua 10 desafios.', icon: 'heart', criteria: { type: 'completed_count', count: 10 } },
  { slug: 'algorithm-explorer', name: 'Exploradora de Algoritmos', description: 'Conclua 20 desafios.', icon: 'compass', criteria: { type: 'completed_count', count: 20 } },
  { slug: 'data-structure-master', name: 'Mestra das Estruturas de Dados', description: 'Conclua 35 desafios.', icon: 'layers', criteria: { type: 'completed_count', count: 35 } },
  { slug: 'bts-brainiac', name: 'BTS Brainiac', description: 'Conclua 50 desafios.', icon: 'brain', criteria: { type: 'completed_count', count: 50 } },
  { slug: 'map-of-the-soul', name: 'Map of the Soul', description: 'Conclua todos os desafios do Nível 4.', icon: 'map', criteria: { type: 'level_completed', level: 'map-of-the-soul' } },
  { slug: 'golden-maknae', name: 'Golden Maknae', description: 'Conclua 10 desafios fáceis.', icon: 'crown', criteria: { type: 'completed_difficulty', difficulty: 'easy', count: 10 } },
  { slug: 'debugging-queen', name: 'Debugging Queen', description: 'Seja aprovada num desafio em que você já tinha sido reprovada.', icon: 'bug', criteria: { type: 'recovered_after_failure' } },
  { slug: 'tree-whisperer', name: 'Encantadora de Árvores', description: 'Conclua todos os desafios de árvores.', icon: 'trees', criteria: { type: 'topic_all', topics: TREE_TOPICS, minimum: 8 } },
  { slug: 'graph-explorer', name: 'Exploradora de Grafos', description: 'Conclua 5 desafios de grafos.', icon: 'network', criteria: { type: 'topic_count', topics: GRAPH_TOPICS, count: 5 } },
  { slug: 'dynamic-dreamer', name: 'Sonhadora Dinâmica', description: 'Conclua 5 desafios de programação dinâmica.', icon: 'infinity', criteria: { type: 'topic_count', topics: DP_TOPICS, count: 5 } },
  { slug: 'purple-legend', name: 'Lenda Roxa', description: 'Conclua todos os 100 desafios.', icon: 'star', criteria: { type: 'all_challenges' } },
];
