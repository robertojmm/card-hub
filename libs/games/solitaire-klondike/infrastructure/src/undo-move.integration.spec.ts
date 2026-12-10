import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@card-hub/database';
import { KyselyGameActionHistory } from '@card-hub/game-action-history';
import { InProcessDomainEventPublisher } from '@card-hub/in-process-domain-event-publisher';
import { KyselyUnitOfWork } from '@card-hub/kysely-unit-of-work';
import {
  DrawFromStockUseCase,
  StartGameUseCase,
  UndoMoveUseCase,
} from '@card-hub/solitaire-klondike-application';
import { SystemClock } from '@card-hub/system-clock';

import { KyselySolitaireKlondikeRepository } from './kysely-solitaire-klondike.repository';
import { createDatabase, createPlayer } from './test-support/database';

describe('Undoing moves against the database', () => {
  let db: Kysely<Database>;

  before(async () => {
    db = await createDatabase();
  });

  after(() => db.destroy());

  function setUp() {
    const uow = new KyselyUnitOfWork(db);
    const history = new KyselyGameActionHistory(uow);
    const dependencies = [
      new KyselySolitaireKlondikeRepository(uow, history),
      new InProcessDomainEventPublisher(),
      uow,
      new SystemClock(),
    ] as const;

    return {
      startGame: new StartGameUseCase(...dependencies),
      drawFromStock: new DrawFromStockUseCase(...dependencies),
      undoMove: new UndoMoveUseCase(...dependencies, history),
    };
  }

  test('goes back one move at a time, down to the deal', async () => {
    const { startGame, drawFromStock, undoMove } = setUp();
    const playerId = (await createPlayer(db)).toPrimitives();

    const dealt = await startGame.execute({ playerId });
    const drawnOnce = await drawFromStock.execute({ playerId });
    await drawFromStock.execute({ playerId });

    const undoneOnce = await undoMove.execute({ playerId });
    assert.deepEqual(undoneOnce.waste, drawnOnce.waste);
    assert.equal(undoneOnce.undos, 1);

    const undoneTwice = await undoMove.execute({ playerId });
    assert.deepEqual(undoneTwice.waste, dealt.waste);
    assert.equal(undoneTwice.stockCount, dealt.stockCount);
    assert.equal(undoneTwice.score, -30);
    assert.equal(undoneTwice.canUndo, false);

    await assert.rejects(undoMove.execute({ playerId }), { name: 'IllegalMoveException' });

    const session = await db
      .selectFrom('gameSession')
      .select(['score', 'undos'])
      .where('id', '=', dealt.id)
      .executeTakeFirstOrThrow();
    assert.deepEqual(session, { score: -30, undos: 2 });
  });
});
