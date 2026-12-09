import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';

import { authClient, useSession } from './auth-client';
import { withNextPath } from './next-path';

/** Who is playing, or the links to sign in and up. */
export function AccountMenu({ className = '' }: { className?: string }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { data: session, isPending } = useSession();

  if (isPending) {
    return null;
  }

  if (!session) {
    return (
      <nav className={`flex items-center gap-1 text-sm ${className}`}>
        <Link
          to={withNextPath('/sign-in', pathname)}
          className="rounded-full px-3 py-1.5 text-cream/80 hover:text-cream"
        >
          {t('auth.signIn')}
        </Link>
        <Link
          to={withNextPath('/sign-up', pathname)}
          className="rounded-full border border-cream/40 px-3 py-1.5 hover:bg-cream/10"
        >
          {t('auth.signUp')}
        </Link>
      </nav>
    );
  }

  return (
    <div className={`flex items-center gap-2 text-sm ${className}`}>
      <Link
        to="/solitaire-klondike/stats"
        title={t('stats.title')}
        className="max-w-40 truncate font-semibold underline-offset-4 hover:underline"
      >
        {session.user.displayUsername ?? session.user.username ?? session.user.name}
      </Link>
      <button
        type="button"
        className="cursor-pointer rounded-full px-3 py-1.5 text-cream/80 hover:text-cream"
        onClick={() => authClient.signOut()}
      >
        {t('auth.signOut')}
      </button>
    </div>
  );
}
