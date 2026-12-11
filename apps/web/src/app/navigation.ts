import { Home, ListChecks, Map, Music2, Trophy, UserRound, type LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Aparece na navegação inferior do celular. */
  mobile: boolean;
}

/** Navegação principal (PRD §3). Rotas em português. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Início', icon: Home, mobile: true },
  { to: '/aprender', label: 'Aprender', icon: Map, mobile: true },
  { to: '/desafios', label: 'Desafios', icon: ListChecks, mobile: true },
  { to: '/musica', label: 'Sala de Música', icon: Music2, mobile: true },
  { to: '/conquistas', label: 'Conquistas', icon: Trophy, mobile: true },
  { to: '/perfil', label: 'Perfil', icon: UserRound, mobile: false },
];
