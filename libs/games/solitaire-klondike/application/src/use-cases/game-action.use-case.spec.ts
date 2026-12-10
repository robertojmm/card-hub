import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { NotFoundException } from '@card-hub/domain-driven-design-application';
import { InvariantViolationException } from '@card-hub/domain-driven-design-domain';
import { Suit } from '@card-hub/playing-cards';
import { PlayerId } from '@card-hub/shared-kernel';
import { IllegalMoveException } from '@card-hub/solitaire-klondike-domain';

import type { GameView } from '../game-view';
import { GetGameInProgressQuery } from '../queries';
import { createContext } from '../test-support/fakes';
import {
  createDeadEndGame,
  createFinishableGame,
  createGame,
  createRecyclableGame,
  NOW,
  PLAYER_ID,
  STARTED_AT,
} from '../test-support/games';
import {
  AbandonGameUseCase,
  DrawFromStockUseCase,
  FinishGameUseCase,
  MoveColumnToColumnUseCase,
  MoveColumnToFoundationUseCase,
  MoveFoundationToColumnUseCase,
  MoveWasteToColumnUseCase,
  MoveWasteToFoundationUseCase,
  RecycleWasteUseCase,
  RestartGameUseCase,
} from '.';

const column = (view: GameView, index: number) =>
  view.columns[index].faceUp.map(card => card.id).join(' ');

const foundation = (view: GameView, suit: Suit) =>
  view.foundations.find(candidate => candidate.suit === suit)?.cards.length;

function setUp(game = createGame()) {
  return { ...createContext(game), game, input: { playerId: PLAYER_ID } };
}

describe('Game actions', () => {
  test('draws from the stock', async () => {
    const { dependencies, eventPublisher, game, input } = setUp();

    const view = await new DrawFromStockUseCase(...dependencies).execute(input);

    assert.equal(view.stockCount, game.stock.length - 1);
    assert.equal(view.waste.length, 3);
    assert.deepEqual(eventPublisher.types, ['cards-drawn']);
  });

  test('recycles the waste', async () => {
    const { dependencies, eventPublisher, game, input } = setUp(createRecyclableGame());

    const view = await new RecycleWasteUseCase(...dependencies).execute(input);

    assert.equal(view.stockCount, game.waste.length);
    assert.equal(view.waste.length, 0);
    assert.deepEqual(eventPublisher.types, ['waste-recycled']);
  });

  test('finishes the game, winning it', async () => {
    const { dependencies, eventPublisher, input } = setUp(createFinishableGame());

    const view = await new FinishGameUseCase(...dependencies).execute(input);

    assert.equal(view.status, 'won');
    assert.deepEqual(eventPublisher.types, ['cards-moved', 'game-won']);
  });

  test('moves from the waste to a column', async () => {
    const { dependencies, input } = setUp();

    const view = await new MoveWasteToColumnUseCase(...dependencies).execute({
      ...input,
      columnIndex: 4,
    });

    assert.equal(column(view, 4), '4-clubs 3-hearts');
  });

  test('moves from the waste to a foundation', async () => {
    const { dependencies, input } = setUp();

    const view = await new MoveWasteToFoundationUseCase(...dependencies).execute(input);

    assert.equal(foundation(view, Suit.Hearts), 3);
  });

  test('moves several cards between columns', async () => {
    const { dependencies, input } = setUp();

    const view = await new MoveColumnToColumnUseCase(...dependencies).execute({
      ...input,
      fromColumnIndex: 2,
      toColumnIndex: 1,
      amount: 2,
    });

    assert.equal(column(view, 1), '9-spades 8-diamonds 7-spades');
    assert.equal(column(view, 2), '9-clubs');
  });

  test('moves from a column to a foundation', async () => {
    const { dependencies, eventPublisher, input } = setUp();

    const view = await new MoveColumnToFoundationUseCase(...dependencies).execute({
      ...input,
      columnIndex: 0,
    });

    assert.equal(foundation(view, Suit.Spades), 1);
    assert.equal(column(view, 0), 'K-clubs');
    assert.equal(view.score, 65);
    assert.deepEqual(eventPublisher.types, ['cards-moved', 'card-turned-over']);
    assert.equal(eventPublisher.published[0].occurredOn, NOW);
  });

  test('moves from a foundation to a column', async () => {
    const { dependencies, input } = setUp();

    const view = await new MoveFoundationToColumnUseCase(...dependencies).execute({
      ...input,
      suit: Suit.Hearts,
      columnIndex: 3,
    });

    assert.equal(column(view, 3), '3-clubs 2-hearts');
    assert.equal(foundation(view, Suit.Hearts), 1);
  });

  test('abandons the game', async () => {
    const { dependencies, eventPublisher, input } = setUp();

    const view = await new AbandonGameUseCase(...dependencies).execute(input);

    assert.equal(view.status, 'abandoned');
    assert.equal(view.finishedAt, NOW.toISOString());
    assert.deepEqual(eventPublisher.types, ['game-abandoned']);
  });

  test('starts the game over at a dead end', async () => {
    const { dependencies, eventPublisher, input } = setUp(createDeadEndGame({ score: 80 }));

    const view = await new RestartGameUseCase(...dependencies).execute(input);

    assert.equal(view.status, 'in-progress');
    assert.equal(view.score, 0);
    assert.equal(view.restarts, 1);
    assert.equal(view.startedAt, STARTED_AT.toISOString());
    assert.equal(view.stockCount, 24);
    assert.deepEqual(
      view.columns.map(({ faceDownCount }) => faceDownCount),
      [0, 1, 2, 3, 4, 5, 6],
    );
    assert.equal(view.isDeadEnd, false);
    assert.deepEqual(eventPublisher.types, ['game-restarted']);
  });

  test('does not start the game over while it can still be won', async () => {
    const { dependencies, eventPublisher, input } = setUp(createGame({ seed: 7 }));

    await assert.rejects(
      new RestartGameUseCase(...dependencies).execute(input),
      IllegalMoveException,
    );
    assert.deepEqual(eventPublisher.types, []);
  });

  test('saves the game, so that the next move goes on from there', async () => {
    const { dependencies, repository, input } = setUp();
    const drawFromStock = new DrawFromStockUseCase(...dependencies);

    await drawFromStock.execute(input);
    const view = await drawFromStock.execute(input);

    assert.equal(view.waste.length, 4);
    assert.deepEqual(await new GetGameInProgressQuery(repository).execute(input), view);
  });

  test('saves the game before pulling its events, for the repository to read them', async () => {
    const { dependencies, repository, input } = setUp();

    await new DrawFromStockUseCase(...dependencies).execute(input);

    assert.deepEqual(repository.eventsOnSave, [['games.solitaire-klondike.cards-drawn']]);
  });

  test('changes nothing when the move is illegal', async () => {
    const { dependencies, eventPublisher, games, game, input } = setUp();

    await assert.rejects(
      new RecycleWasteUseCase(...dependencies).execute(input),
      IllegalMoveException,
    );

    assert.deepEqual([...games.values()], [game]);
    assert.deepEqual(eventPublisher.types, []);
  });

  test('changes nothing when publishing its events fails', async () => {
    const { dependencies, eventPublisher, games, game, input } = setUp();
    eventPublisher.error = new Error('publisher down');

    await assert.rejects(new DrawFromStockUseCase(...dependencies).execute(input), {
      message: 'publisher down',
    });

    assert.deepEqual([...games.values()], [game]);
  });

  test('are not possible when the player has no game in progress', async () => {
    const finished = createGame({ finishedAt: NOW.toISOString() });
    const another = createGame({ playerId: PlayerId.generate().toPrimitives() });
    const { dependencies, eventPublisher, games } = createContext(finished, another);

    await assert.rejects(
      new DrawFromStockUseCase(...dependencies).execute({ playerId: PLAYER_ID }),
      NotFoundException,
    );

    assert.deepEqual([...games.values()], [finished, another]);
    assert.deepEqual(eventPublisher.types, []);
  });

  test('cannot be repeated once the game is over', async () => {
    const { dependencies, eventPublisher, input } = setUp();
    const abandonGame = new AbandonGameUseCase(...dependencies);

    await abandonGame.execute(input);
    await assert.rejects(abandonGame.execute(input), NotFoundException);

    assert.deepEqual(eventPublisher.types, ['game-abandoned']);
  });

  test('require a well formed player id', async () => {
    const { dependencies } = setUp();

    await assert.rejects(
      new DrawFromStockUseCase(...dependencies).execute({ playerId: 'nope' }),
      InvariantViolationException,
    );
  });
});
