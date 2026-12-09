import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { AccountMenu } from '../auth/account-menu';
import { LanguagePicker } from '../i18n/language-picker';
import { debugOverlaySetting } from '../settings';
import { DeckPicker } from './deck-picker';
import { KlondikeRules } from './klondike-rules';

const CREDITS = [
  ['options.creditClassic', 'https://www.me.uk/cards/'],
  ['options.creditOrnamental', 'https://nicubunu.ro/graphics:playingcards:ornamental'],
  ['options.creditDeckBuilder', 'https://deckbuilderapp.app/poker-deck/'],
] as const;

export default function OptionsPage() {
  const { t } = useTranslation();

  return (
    <div className="suit-pattern min-h-dvh">
      <title>{`${t('options.title')} · Card Hub`}</title>

      <header className="flex items-center justify-between gap-4 px-3 py-3 sm:px-6">
        <Link to="/" className="font-display text-xl hover:text-gold sm:text-2xl">
          <span aria-hidden="true">←</span> Card Hub
        </Link>
        <AccountMenu />
      </header>

      <main className="mx-auto flex max-w-3xl flex-col gap-8 px-4 pt-6 pb-12">
        <h1 className="font-display text-4xl">{t('options.title')}</h1>

        <Section title={t('options.deck')} detail={t('options.deckDetail')}>
          <DeckPicker />
        </Section>

        <Section title={t('options.language')}>
          <LanguagePicker className="text-base" />
        </Section>

        <Section title={t('options.rules')}>
          <details className="group" open>
            <summary className="cursor-pointer font-display text-xl">
              {t('catalog.games.solitaireKlondike.name')}
            </summary>
            <div className="mt-4">
              <KlondikeRules />
            </div>
          </details>
        </Section>

        <Section title={t('options.debug')}>
          <DebugToggle />
        </Section>

        <Section title={t('options.credits')} detail={t('options.creditsDetail')}>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-cream/85">
            {CREDITS.map(([key, url]) => (
              <li key={key}>
                <Trans
                  i18nKey={key}
                  components={{
                    author: (
                      // biome-ignore lint/a11y/useAnchorContent: Trans puts the author's name inside.
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-gold underline"
                      />
                    ),
                  }}
                />
              </li>
            ))}
          </ul>
        </Section>
      </main>
    </div>
  );
}

function DebugToggle() {
  const { t } = useTranslation();
  const isEnabled = debugOverlaySetting.use();

  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        className="mt-1 size-4 accent-gold"
        checked={isEnabled}
        onChange={event => debugOverlaySetting.set(event.target.checked)}
      />
      <span>
        {t('options.showDebug')}
        <span className="block text-cream/70 text-sm">{t('options.showDebugDetail')}</span>
      </span>
    </label>
  );
}

function Section({
  title,
  detail,
  children,
}: {
  title: string;
  detail?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-cream/15 bg-felt-dark/60 p-6 shadow-xl">
      <h2 className="font-display text-2xl">{title}</h2>
      {detail && <p className="mt-1 text-cream/70 text-sm">{detail}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}
