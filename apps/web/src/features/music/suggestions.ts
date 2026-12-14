/**
 * Playlists sugeridas (PRD §10.2) como buscas temáticas: os vídeos vêm sempre da busca real do YouTube,
 * nunca de uma lista de IDs escrita à mão.
 */
export const SUGGESTED_SEARCHES = [
  { label: 'MVs oficiais', query: 'BTS official MV' },
  { label: 'Ao vivo', query: 'BTS live performance' },
  { label: 'Era Love Yourself', query: 'BTS Love Yourself' },
  { label: 'Map of the Soul', query: 'BTS Map of the Soul' },
  { label: 'Solos', query: 'BTS solo official MV' },
  { label: 'Para focar', query: 'BTS piano study' },
] as const;
