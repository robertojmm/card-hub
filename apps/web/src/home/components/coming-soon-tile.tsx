import { useTranslation } from 'react-i18next';

import { CardBack } from '../../playing-cards/card-image';
import { CardFan } from './card-fan';

export function ComingSoonTile() {
  const { t } = useTranslation();

  return (
    <div className="group flex min-h-72 flex-col items-center justify-center gap-6 rounded-3xl border-2 border-dashed border-cream/20 p-6 text-center">
      <CardFan className="card-fan-small opacity-60">
        <CardBack />
        <CardBack />
        <CardBack />
      </CardFan>
      <div>
        <h3 className="font-display text-2xl text-cream/90">{t('home.comingSoon')}</h3>
        <p className="mt-2 text-cream/70">{t('home.comingSoonDetail')}</p>
      </div>
    </div>
  );
}
