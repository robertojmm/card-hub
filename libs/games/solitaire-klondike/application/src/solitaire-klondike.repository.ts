import type { Nullish } from '@card-hub/custom-types';
import { Repository } from '@card-hub/domain-driven-design-application';
import type { PlayerId } from '@card-hub/shared-kernel';
import type { SolitaireKlondike } from '@card-hub/solitaire-klondike-domain';

export abstract class SolitaireKlondikeRepository extends Repository<SolitaireKlondike> {
  abstract findInProgressByPlayerId(playerId: PlayerId): Promise<Nullish<SolitaireKlondike>>;
}
