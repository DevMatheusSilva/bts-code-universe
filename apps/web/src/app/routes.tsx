import type { RouteObject } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { AchievementsPage } from '@/features/achievements/AchievementsPage';
import { ChallengesPage } from '@/features/challenges/ChallengesPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { LearnPage } from '@/features/learn/LearnPage';
import { MusicPage } from '@/features/music/MusicPage';
import { ProfilePage } from '@/features/profile/ProfilePage';
import { NotFoundPage } from './NotFoundPage';

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'aprender', element: <LearnPage /> },
      { path: 'desafios', element: <ChallengesPage /> },
      // Workspace ocupa a tela toda (sem a largura máxima das outras páginas).
      {
        path: 'desafios/:slug',
        handle: { fullBleed: true },
        // Carregado sob demanda: markdown, workspace e (depois) o Monaco ficam fora do bundle inicial.
        lazy: async () => ({ Component: (await import('@/features/workspace/ChallengeWorkspacePage')).ChallengeWorkspacePage }),
      },
      { path: 'musica', element: <MusicPage /> },
      { path: 'conquistas', element: <AchievementsPage /> },
      { path: 'perfil', element: <ProfilePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
