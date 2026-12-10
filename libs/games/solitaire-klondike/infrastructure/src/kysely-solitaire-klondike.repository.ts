import type { Nullish } from '@card-hub/custom-types';
import type { Database } from '@card-hub/database';
import { ConflictException } from '@card-hub/domain-driven-design-application';
import type { GameActionHistory } from '@card-hub/game-action-history';
import type { KyselyUnitOfWork } from '@card-hub/kysely-unit-of-work';
import type { PlayerId } from '@card-hub/shared-kernel';
import { SolitaireKlondikeRepository } from '@card-hub/solitaire-klondike-application';
import {
  type GameStatus,
  SolitaireKlondike,
  type SolitaireKlondikePrimitives,
} from '@card-hub/solitaire-klondike-domain';

import { recordActionHistory } from './solitaire-klondike-action-history';

const GAME_ID = 'solitaire-klondike';
const IN_PROGRESS: GameStatus = 'in-progress';
const UNIQUE_VIOLATION = '23505';
const IN_PROGRESS_INDEX = 'game_session_in_progress_idx';

export class KyselySolitaireKlondikeRepository extends SolitaireKlondikeRepository {
  constructor(
    private readonly uow: KyselyUnitOfWork<Database>,
    private readonly history: GameActionHistory,
  ) {
    super();
  }

  async findInProgressByPlayerId(playerId: PlayerId): Promise<Nullish<SolitaireKlondike>> {
    const row = await this.uow.db
      .selectFrom('gameSession')
      .select('state')
      .where('gameId', '=', GAME_ID)
      .where('playerId', '=', playerId.toPrimitives())
      .where('status', '=', IN_PROGRESS)
      .$if(this.uow.isRunning(), query => query.forUpdate())
      .executeTakeFirst();

    return row
      ? SolitaireKlondike.fromPrimitives(row.state as SolitaireKlondikePrimitives)
      : undefined;
  }

  async save(game: SolitaireKlondike): Promise<void> {
    const primitives = game.toPrimitives();
    const changes = {
      status: game.status,
      score: primitives.score,
      restarts: game.restarts,
      undos: game.undos,
      finishedAt: primitives.finishedAt ? new Date(primitives.finishedAt) : null,
      state: JSON.stringify(primitives),
    };

    try {
      await this.uow.db
        .insertInto('gameSession')
        .values({
          id: primitives.id,
          gameId: GAME_ID,
          playerId: primitives.playerId,
          mode: `draw-${primitives.drawCount}`,
          startedAt: new Date(primitives.startedAt),
          ...changes,
        })
        .onConflict(conflict => conflict.column('id').doUpdateSet(changes))
        .execute();
    } catch (error) {
      if (isAnotherGameInProgress(error)) {
        throw new ConflictException('The player already has a game in progress', { cause: error });
      }

      throw error;
    }

    await recordActionHistory(game, this.history);
  }
}

function isAnotherGameInProgress(error: unknown): boolean {
  return (
    error instanceof Error &&
    'code' in error &&
    error.code === UNIQUE_VIOLATION &&
    'constraint' in error &&
    error.constraint === IN_PROGRESS_INDEX
  );
}
