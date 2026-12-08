import type { Nullish } from '@card-games/custom-types';
import { Repository } from '@card-games/domain-driven-design-application';
import type { PlayerId } from '@card-games/shared-kernel';
import type { SolitaireKlondike } from '@card-games/solitaire-klondike-domain';

export abstract class SolitaireKlondikeRepository extends Repository<SolitaireKlondike> {
  abstract findInProgressByPlayerId(playerId: PlayerId): Promise<Nullish<SolitaireKlondike>>;
}
