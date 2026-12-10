import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@card-hub/database';
import { ConflictException } from '@card-hub/domain-driven-design-application';
import { Uuid } from '@card-hub/domain-driven-design-domain';
import { KyselyGameActionHistory } from '@card-hub/game-action-history';
import { KyselyUnitOfWork } from '@card-hub/kysely-unit-of-work';
import { PlayerId } from '@card-hub/shared-kernel';
import { SolitaireKlondike } from '@card-hub/solitaire-klondike-domain';

import { KyselySolitaireKlondikeRepository } from './kysely-solitaire-klondike.repository';
import { createDatabase, createPlayer } from './test-support/database';

const STARTED_AT = new Date('2026-01-01T10:00:00.000Z');
const FINISHED_AT = new Date('2026-01-01T10:05:00.000Z');

const startGame = (playerId: PlayerId) =>
  SolitaireKlondike.initializeGame({ playerId, now: new Date() });

describe('KyselySolitaireKlondikeRepository', () => {
  let db: Kysely<Database>;
  let uow: KyselyUnitOfWork<Database>;
  let repository: KyselySolitaireKlondikeRepository;

  before(async () => {
    db = await createDatabase();
    uow = new KyselyUnitOfWork(db);
    repository = new KyselySolitaireKlondikeRepository(uow, new KyselyGameActionHistory(uow));
  });

  after(() => db.destroy());

  test('finds a saved game exactly as it was', async () => {
    const playerId = await createPlayer(db);
    const game = startGame(playerId);
    await repository.save(game);
    await repository.save(startGame(await createPlayer(db)));

    const found = await repository.findInProgressByPlayerId(playerId);

    assert.deepEqual(found?.toPrimitives(), game.toPrimitives());
  });

  test('replaces a game that was already saved', async () => {
    const playerId = await createPlayer(db);
    const game = startGame(playerId);
    await repository.save(game);

    game.drawFromStock();
    await repository.save(game);

    const found = await repository.findInProgressByPlayerId(playerId);
    assert.deepEqual(found?.toPrimitives(), game.toPrimitives());
  });

  test('keeps the history of the game in progress, to undo its moves', async () => {
    const playerId = await createPlayer(db);
    const game = startGame(playerId);
    await repository.save(game);
    game.pullEvents();
    game.drawFromStock();
    await repository.save(game);
    game.pullEvents();

    const history = () =>
      db
        .selectFrom('gameActionHistory')
        .select(['sequence', 'events', 'stateAfter'])
        .where('gameSessionId', '=', game.id.toPrimitives())
        .orderBy('sequence')
        .execute();

    const rows = await history();
    assert.deepEqual(
      rows.map(row => [row.sequence, (row.events as { type: string }[]).map(event => event.type)]),
      [
        [1, ['games.solitaire-klondike.game-started']],
        [2, ['games.solitaire-klondike.cards-drawn']],
      ],
    );
    assert.deepEqual(rows[1].stateAfter, JSON.parse(JSON.stringify(game.toPrimitives())));

    game.abandon(new Date());
    await repository.save(game);

    assert.deepEqual(await history(), []);
  });

  test('does not find finished games', async () => {
    const playerId = await createPlayer(db);
    const game = startGame(playerId);
    await repository.save(game);

    game.abandon(new Date());
    await repository.save(game);

    assert.equal(await repository.findInProgressByPlayerId(playerId), undefined);
  });

  test('finds nothing for a player without games', async () => {
    assert.equal(await repository.findInProgressByPlayerId(PlayerId.generate()), undefined);
  });

  test('does not allow two games in progress for the same player', async () => {
    const playerId = await createPlayer(db);
    const game = startGame(playerId);
    await repository.save(game);

    await assert.rejects(repository.save(startGame(playerId)), ConflictException);

    const found = await repository.findInProgressByPlayerId(playerId);
    assert.ok(found?.isEqualTo(game));
  });

  test('allows a new game once the previous one is finished', async () => {
    const playerId = await createPlayer(db);
    const previous = startGame(playerId);
    previous.abandon(new Date());
    await repository.save(previous);
    const game = startGame(playerId);

    await repository.save(game);

    const found = await repository.findInProgressByPlayerId(playerId);
    assert.ok(found?.isEqualTo(game));
  });

  test('requires the player to exist', async () => {
    await assert.rejects(
      repository.save(startGame(PlayerId.generate())),
      (error: unknown) => !(error instanceof ConflictException),
    );
  });

  test('keeps the data statistics are drawn from up to date', async () => {
    const playerId = await createPlayer(db);
    const game = SolitaireKlondike.initializeGame({
      playerId,
      now: STARTED_AT,
      drawCount: 3,
    });
    const findSession = () =>
      db
        .selectFrom('gameSession')
        .select(['id', 'gameId', 'mode', 'status', 'score', 'restarts', 'startedAt', 'finishedAt'])
        .where('playerId', '=', playerId.toPrimitives())
        .executeTakeFirst();
    const session = {
      id: game.id.toPrimitives(),
      gameId: 'solitaire-klondike',
      mode: 'draw-3',
      status: 'in-progress',
      score: 0,
      restarts: 0,
      startedAt: STARTED_AT,
      finishedAt: null,
    };

    await repository.save(game);
    assert.deepEqual(await findSession(), session);

    const scored = SolitaireKlondike.fromPrimitives({
      ...game.toPrimitives(),
      score: 50,
      restarts: 2,
    });
    await repository.save(scored);
    assert.deepEqual(await findSession(), { ...session, score: 50, restarts: 2 });

    scored.abandon(FINISHED_AT);
    await repository.save(scored);
    assert.deepEqual(await findSession(), {
      ...session,
      score: 50,
      restarts: 2,
      status: 'abandoned',
      finishedAt: FINISHED_AT,
    });
  });

  test('ignores sessions of other games', async () => {
    const playerId = await createPlayer(db);
    await db.insertInto('game').values({ id: 'another-game', name: 'Another game' }).execute();
    await db
      .insertInto('gameSession')
      .values({
        id: Uuid.generate().toPrimitives(),
        gameId: 'another-game',
        playerId: playerId.toPrimitives(),
        mode: 'default',
        status: 'in-progress',
        score: 0,
        startedAt: STARTED_AT,
        state: '{}',
      })
      .execute();
    assert.equal(await repository.findInProgressByPlayerId(playerId), undefined);

    await assert.doesNotReject(repository.save(startGame(playerId)));
  });

  test('takes part in the unit of work', async () => {
    const playerId = await createPlayer(db);
    const game = startGame(playerId);

    await assert.rejects(
      uow.run(async () => {
        await repository.save(game);
        assert.ok((await repository.findInProgressByPlayerId(playerId))?.isEqualTo(game));
        throw new Error('rolled back');
      }),
      { message: 'rolled back' },
    );

    assert.equal(await repository.findInProgressByPlayerId(playerId), undefined);
  });
});
