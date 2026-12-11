import { UserRound } from 'lucide-react';
import { Link } from 'react-router';
import { Logo } from './Logo';

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line-soft bg-bg/85 px-4 py-3 backdrop-blur lg:hidden">
      <Link to="/" aria-label="BTS Code Universe — início">
        <Logo />
      </Link>
      <Link to="/perfil" aria-label="Perfil e configurações" className="grid size-10 place-items-center rounded-full bg-elevated text-muted hover:text-text">
        <UserRound aria-hidden className="size-5" />
      </Link>
    </header>
  );
}
