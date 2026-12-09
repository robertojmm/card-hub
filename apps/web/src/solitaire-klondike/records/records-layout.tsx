import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { AccountMenu } from '../../auth/account-menu';
import { LanguagePicker } from '../../i18n/language-picker';
import { OptionsLink } from '../../options/options-link';

/** The frame of the pages about finished games: stats and leaderboard. */
export function RecordsLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="suit-pattern min-h-dvh">
      <title>{`${title} · Card Hub`}</title>

      <header className="flex items-center justify-between gap-4 px-3 py-3 sm:px-6">
        <Link to="/solitaire-klondike" className="font-display text-xl hover:text-gold sm:text-2xl">
          <span aria-hidden="true">←</span> Card Hub
        </Link>
        <div className="flex items-center gap-3">
          <AccountMenu className="max-sm:hidden" />
          <LanguagePicker />
          <OptionsLink />
        </div>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col gap-8 px-4 pt-6 pb-12">{children}</main>
    </div>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-3xl border border-cream/15 bg-felt-dark/60 p-6 shadow-xl ${className}`}
    >
      {children}
    </section>
  );
}
