import { NavLink } from 'react-router';
import { NAV_ITEMS } from '@/app/navigation';
import { cn } from '../ui/cn';
import { ApiStatus } from './ApiStatus';
import { Logo } from './Logo';

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line-soft bg-surface/60 px-4 py-6 backdrop-blur lg:flex">
      <NavLink to="/" className="mb-10 px-2" aria-label="BTS Code Universe — início">
        <Logo />
      </NavLink>
      <nav aria-label="Navegação principal">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary/15 text-text shadow-[inset_0_0_0_1px_rgb(167_139_250/0.25)]'
                      : 'text-muted hover:bg-elevated/70 hover:text-text',
                  )
                }
              >
                <Icon aria-hidden className="size-[18px]" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto space-y-3 px-2">
        <ApiStatus />
        <p className="text-[11px] leading-relaxed text-faint">
          Projeto fan-made e não oficial, sem vínculo com o BTS, a HYBE ou a BIGHIT MUSIC.
        </p>
      </div>
    </aside>
  );
}
