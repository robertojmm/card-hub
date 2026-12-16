import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { useSession } from '../../auth/auth-client';
import { withNextPath } from '../../auth/next-path';
import type { DrawCount } from '../types';
import { useLeaderboard } from './api';
import { formatDate } from './format';
import { Panel, RecordsLayout } from './records-layout';
import { RestartsMark } from './restarts-mark';

const DRAW_COUNTS: DrawCount[] = [1, 3];

export default function LeaderboardPage() {
  const { t, i18n } = useTranslation();
  const { data: session } = useSession();
  const [drawCount, setDrawCount] = useState<DrawCount>(1);
  const leaderboard = useLeaderboard(drawCount);
  const myName = session?.user.displayUsername ?? session?.user.username;

  return (
    <RecordsLayout title={t('leaderboard.title')}>
      <div>
        <h1 className="font-display text-4xl">{t('leaderboard.title')}</h1>
        <p className="mt-1 text-cream/75">
          {t('catalog.games.solitaireKlondike.name')}. {t('leaderboard.detail')}
        </p>
      </div>

      <fieldset className="flex flex-wrap gap-2">
        {DRAW_COUNTS.map(option => (
          <button
            key={option}
            type="button"
            aria-pressed={option === drawCount}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm ${
              option === drawCount
                ? 'bg-gold font-semibold text-felt-dark'
                : 'border border-cream/30 hover:bg-cream/10'
            }`}
            onClick={() => setDrawCount(option)}
          >
            {t('stats.drawCount', { count: option })}
          </button>
        ))}
      </fieldset>

      <Panel className="max-sm:p-4">
        {leaderboard.isPending && <p aria-busy="true">{t('solitaireKlondike.loading')}</p>}

        {leaderboard.isError && (
          <p role="alert">
            {t('leaderboard.failedToLoad')}{' '}
            <button
              type="button"
              className="cursor-pointer underline"
              onClick={() => leaderboard.refetch()}
            >
              {t('common.retry')}
            </button>
          </p>
        )}

        {leaderboard.data?.length === 0 && (
          <p className="text-cream/75">{t('leaderboard.empty')}</p>
        )}

        {leaderboard.data && leaderboard.data.length > 0 && (
          <table className="w-full text-left max-sm:text-sm">
            <thead className="text-cream/60 text-xs sm:text-sm">
              <tr>
                <th className="py-2 pr-2 font-normal sm:pr-4">
                  <span className="max-sm:sr-only">{t('leaderboard.position')}</span>
                </th>
                <th className="py-2 pr-2 font-normal sm:pr-4">{t('leaderboard.player')}</th>
                <th className="py-2 pr-2 text-right font-normal sm:pr-4">
                  {t('leaderboard.score')}
                </th>
                <th className="py-2 pr-2 text-right font-normal sm:pr-4">
                  {t('leaderboard.totalScore')}
                </th>
                <th className="py-2 text-right font-normal sm:pr-4">
                  <span className="max-sm:sr-only">{t('leaderboard.undos')}</span>
                </th>
                <th className="py-2 text-right font-normal max-sm:hidden">
                  {t('leaderboard.date')}
                </th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.data.map(entry => {
                const isMine = entry.playerName === myName;

                return (
                  <tr
                    key={entry.playerName}
                    className={`border-cream/10 border-t ${isMine ? 'font-semibold text-gold' : ''}`}
                  >
                    <td className="py-2 pr-2 tabular-nums sm:pr-4">{entry.position}</td>
                    <td className="max-w-28 truncate py-2 pr-2 sm:max-w-40 sm:pr-4">
                      {entry.playerName} {isMine && t('leaderboard.you')}
                    </td>
                    <td className="py-2 pr-2 text-right tabular-nums sm:pr-4">
                      <RestartsMark restarts={entry.restarts} />
                      {entry.score}
                    </td>
                    <td className="py-2 pr-2 text-right tabular-nums sm:pr-4">
                      {entry.totalScore}
                    </td>
                    <td
                      title={t('solitaireKlondike.undos', { count: entry.undos })}
                      className={`whitespace-nowrap py-2 text-right tabular-nums sm:pr-4 ${entry.undos === 0 ? 'text-cream/40' : ''}`}
                    >
                      ↶ {entry.undos}
                    </td>
                    <td className="py-2 text-right text-sm max-sm:hidden">
                      {formatDate(entry.wonAt, i18n.language)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {leaderboard.data?.some(entry => entry.restarts > 0) && (
          <p className="text-cream/60 text-sm">{t('leaderboard.restartsNote')}</p>
        )}
        {leaderboard.data?.some(entry => entry.undos > 0) && (
          <p className="text-cream/60 text-sm">{t('leaderboard.undosNote')}</p>
        )}
      </Panel>

      {session ? (
        <Link to="/solitaire-klondike/stats" className="text-gold underline underline-offset-4">
          {t('stats.title')}
        </Link>
      ) : (
        <Link
          to={withNextPath('/sign-up', '/solitaire-klondike/leaderboard')}
          className="text-gold underline underline-offset-4"
        >
          {t('leaderboard.signUpToCompete')}
        </Link>
      )}
    </RecordsLayout>
  );
}
