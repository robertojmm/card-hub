import { useTranslation } from 'react-i18next';

import {
  backUrl,
  CARD_DECKS,
  type CardDeck,
  cardUrl,
  setCardDeck,
  useCardDeck,
} from '../playing-cards/card-decks';
import type { Rank, Suit } from '../playing-cards/types';

const DECKS = Object.keys(CARD_DECKS) as CardDeck[];
const PREVIEW: [Rank, Suit][] = [
  ['A', 'spades'],
  ['K', 'hearts'],
  ['Q', 'clubs'],
];
const CARD_CLASS_NAME = 'h-24 w-[4.3rem] rounded-[5%/3.6%] shadow-md ring-1 ring-black/25';

export function DeckPicker() {
  const { t } = useTranslation();
  const current = useCardDeck();

  return (
    <fieldset className="grid gap-4 sm:grid-cols-3">
      <legend className="sr-only">{t('options.deck')}</legend>
      {DECKS.map(deck => (
        <label
          key={deck}
          className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-3 sm:flex-col sm:gap-3 sm:p-4 transition has-focus-visible:outline-2 has-focus-visible:outline-gold ${
            deck === current ? 'border-gold bg-gold/10' : 'border-cream/15 hover:border-cream/40'
          }`}
        >
          <input
            type="radio"
            name="deck"
            value={deck}
            checked={deck === current}
            className="sr-only"
            onChange={() => setCardDeck(deck)}
          />
          <span className="flex -space-x-8" aria-hidden="true">
            <img src={backUrl(deck)} alt="" className={CARD_CLASS_NAME} />
            {PREVIEW.map(([rank, suit]) => (
              <img key={suit} src={cardUrl(deck, rank, suit)} alt="" className={CARD_CLASS_NAME} />
            ))}
          </span>
          <span className={deck === current ? 'font-semibold text-gold' : ''}>
            {t(`options.decks.${deck}`)}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
