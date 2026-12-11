import { NavLink } from 'react-router';
import { NAV_ITEMS } from '@/app/navigation';
import { cn } from '../ui/cn';

export function BottomNav() {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {NAV_ITEMS.filter((i) => i.mobile).map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
                  isActive ? 'text-accent' : 'text-faint hover:text-text',
                )
              }
            >
              <Icon aria-hidden className="size-5" />
              <span className="max-w-full truncate px-1">{label.replace('Sala de ', '')}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
