import { useTranslation } from 'react-i18next';

const SECTIONS = ['goal', 'setup', 'columns', 'stock', 'foundations'] as const;
const SCORING = [
  ['toFoundation', '+10'],
  ['wasteToColumn', '+5'],
  ['turnOver', '+5'],
  ['fromFoundation', '−15'],
  ['recycle', '−100'],
] as const;

/** As the API applies them: keep in step with the domain's rules and scoring. */
export function KlondikeRules() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-5">
      {SECTIONS.map(section => (
        <div key={section}>
          <h4 className="font-semibold text-gold">{t(`options.klondike.${section}Title`)}</h4>
          <p className="text-cream/85">{t(`options.klondike.${section}`)}</p>
        </div>
      ))}

      <div>
        <h4 className="font-semibold text-gold">{t('options.klondike.scoringTitle')}</h4>
        <table className="mt-2 w-full text-sm">
          <tbody>
            {SCORING.map(([key, points]) => (
              <tr key={key} className="border-cream/10 border-t">
                <td className="py-1.5 pr-4">{t(`options.klondike.scoring.${key}`)}</td>
                <td className="py-1.5 text-right tabular-nums">{points}</td>
              </tr>
            ))}
            <tr className="border-cream/10 border-t">
              <td className="py-1.5 pr-4">{t('options.klondike.scoring.timeBonus')}</td>
              <td className="whitespace-nowrap py-1.5 text-right">
                {t('options.klondike.scoring.timeBonusPoints')}
              </td>
            </tr>
          </tbody>
        </table>
        <p className="mt-2 text-cream/70 text-sm">{t('options.klondike.scoringDetail')}</p>
      </div>

      <div>
        <h4 className="font-semibold text-gold">{t('options.klondike.endTitle')}</h4>
        <p className="text-cream/85">{t('options.klondike.end')}</p>
      </div>
    </div>
  );
}
