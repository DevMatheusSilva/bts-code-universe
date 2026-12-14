import { Outlet, useMatches } from 'react-router';
import { cn } from '@/components/ui/cn';
import { BottomNav } from './BottomNav';
import { MobileHeader } from './MobileHeader';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const fullBleed = useMatches().some((m) => (m.handle as { fullBleed?: boolean } | undefined)?.fullBleed);
  return (
    <>
      <div aria-hidden className="starfield" />
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
      >
        Pular para o conteúdo
      </a>
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <MobileHeader />
          <main
            id="conteudo"
            tabIndex={-1}
            className={cn(
              'w-full flex-1',
              fullBleed
                ? 'px-3 pb-28 pt-3 lg:h-dvh lg:flex-none lg:overflow-hidden lg:p-4'
                : 'mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10',
            )}
          >
            <Outlet />
          </main>
        </div>
      </div>
      <BottomNav />
    </>
  );
}
