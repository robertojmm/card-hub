import { useTranslation } from 'react-i18next';
import { Link, Navigate } from 'react-router';

import { useSession } from '../../auth/auth-client';
import { withNextPath } from '../../auth/next-path';
import { type DrawCountStats, useStats } from './api';
import { formatDate, formatDuration, formatPercentage } from './format';
import { Panel, RecordsLayout } from './records-layout';
import { RestartsMark, UndosMark } from './restarts-mark';

const PATH = '/solitaire-klondike/stats';

export default function StatsPage() {
  const { t, i18n } = useTranslation();
  const session = useSession();
  const stats = useStats();

  if (!session.isPending && !session.data) {
    return <Navigate to={withNextPath('/sign-in', PATH)} replace />;
  }

  return (
    <RecordsLayout title={t('stats.title')}>
      <div>
        <h1 className="font-display text-4xl">{t('stats.title')}</h1>
        <p className="mt-1 text-cream/75">{t('catalog.games.solitaireKlondike.name')}</p>
      </div>

      {stats.isPending && <p aria-busy="true">{t('solitaireKlondike.loading')}</p>}

      {stats.isError && (
        <p role="alert">
          {t('stats.failedToLoad')}{' '}
          <button
            type="button"
            className="cursor-pointer underline"
            onClick={() => stats.refetch()}
          >
            {t('common.retry')}
          </button>
        </p>
      )}

      {stats.data && (
        <>
          <div className="grid gap-6 sm:grid-cols-2">
            {stats.data.byDrawCount.map(entry => (
              <DrawCountPanel key={entry.drawCount} stats={entry} />
            ))}
          </div>

          <Panel>
            <h2 className="mb-4 font-display text-2xl">{t('stats.recentGames')}</h2>
            {stats.data.recentGames.length === 0 ? (
              <p className="text-cream/75">{t('stats.noGames')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-cream/60">
                    <tr>
                      <th className="py-2 pr-4 font-normal">{t('stats.date')}</th>
                      <th className="py-2 pr-4 font-normal">{t('stats.mode')}</th>
                      <th className="py-2 pr-4 font-normal">{t('stats.result')}</th>
                      <th className="py-2 pr-4 text-right font-normal">{t('stats.score')}</th>
                      <th className="py-2 text-right font-normal">{t('stats.duration')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.data.recentGames.map(game => (
                      <tr key={game.id} className="border-cream/10 border-t">
                        <td className="py-2 pr-4">{formatDate(game.finishedAt, i18n.language)}</td>
                        <td className="py-2 pr-4">
                          {t('stats.drawCount', { count: game.drawCount })}
                        </td>
                        <td
                          className={`py-2 pr-4 ${game.status === 'won' ? 'text-gold' : 'text-cream/70'}`}
                        >
                          {t(game.status === 'won' ? 'stats.resultWon' : 'stats.resultAbandoned')}
                        </td>
                        <td className="py-2 pr-4 text-right tabular-nums">
                          <RestartsMark restarts={game.restarts} />
                          <UndosMark undos={game.undos} />
                          {game.score}
                        </td>
                        <td className="py-2 text-right tabular-nums">
                          {formatDuration(
                            (Date.parse(game.finishedAt) - Date.parse(game.startedAt)) / 1000,
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </>
      )}

      <Link to="/solitaire-klondike/leaderboard" className="text-gold underline underline-offset-4">
        {t('solitaireKlondike.seeLeaderboard')}
      </Link>
    </RecordsLayout>
  );
}

function DrawCountPanel({ stats }: { stats: DrawCountStats }) {
  const { t, i18n } = useTranslation();
  const none = t('stats.none');
  const rows = [
    [t('stats.played'), stats.played],
    [t('stats.won'), stats.won],
    [t('stats.abandoned'), stats.abandoned],
    [
      t('stats.winRate'),
      stats.played === 0 ? none : formatPercentage(stats.winRate, i18n.language),
    ],
    [t('stats.bestScore'), stats.bestScore ?? none],
    [
      t('stats.fastestWin'),
      stats.fastestWinInSeconds === undefined ? none : formatDuration(stats.fastestWinInSeconds),
    ],
  ] as const;

  return (
    <Panel>
      <h2 className="mb-4 font-display text-2xl">
        {t('stats.drawCount', { count: stats.drawCount })}
      </h2>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-cream/60 text-sm">{label}</dt>
            <dd className="font-semibold text-xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
