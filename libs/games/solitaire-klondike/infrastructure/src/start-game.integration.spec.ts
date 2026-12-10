import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@card-hub/database';
import { KyselyGameActionHistory } from '@card-hub/game-action-history';
import { InProcessDomainEventPublisher } from '@card-hub/in-process-domain-event-publisher';
import { KyselyUnitOfWork } from '@card-hub/kysely-unit-of-work';
import { StartGameUseCase } from '@card-hub/solitaire-klondike-application';
import { GameStartedDomainEvent } from '@card-hub/solitaire-klondike-domain';
import { SystemClock } from '@card-hub/system-clock';

import { KyselySolitaireKlondikeRepository } from './kysely-solitaire-klondike.repository';
import { createDatabase, createPlayer } from './test-support/database';

describe('Starting a game against the database', () => {
  let db: Kysely<Database>;
  let publisher: InProcessDomainEventPublisher;
  let startGame: StartGameUseCase;
  let playerId: string;

  before(async () => {
    db = await createDatabase();
  });

  beforeEach(async () => {
    const uow = new KyselyUnitOfWork(db);
    publisher = new InProcessDomainEventPublisher();
    startGame = new StartGameUseCase(
      new KyselySolitaireKlondikeRepository(uow, new KyselyGameActionHistory(uow)),
      publisher,
      uow,
      new SystemClock(),
    );
    playerId = (await createPlayer(db)).toPrimitives();
  });

  after(() => db.destroy());

  const findSessions = () =>
    db
      .selectFrom('gameSession')
      .select(['id', 'mode', 'status'])
      .where('playerId', '=', playerId)
      .orderBy('status')
      .execute();

  test('abandons the previous game', async () => {
    const previous = await startGame.execute({ playerId });
    const current = await startGame.execute({ playerId, drawCount: 3 });

    assert.deepEqual(await findSessions(), [
      { id: previous.id, mode: 'draw-1', status: 'abandoned' },
      { id: current.id, mode: 'draw-3', status: 'in-progress' },
    ]);
  });

  test('saves nothing when an event handler fails', async () => {
    const previous = await startGame.execute({ playerId });
    publisher.subscribe(GameStartedDomainEvent, async () => {
      throw new Error('handler down');
    });

    await assert.rejects(startGame.execute({ playerId }), { message: 'handler down' });

    assert.deepEqual(await findSessions(), [
      { id: previous.id, mode: 'draw-1', status: 'in-progress' },
    ]);
  });
});
