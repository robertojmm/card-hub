import 'reflect-metadata';

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BadRequestException } from '@nestjs/common';

import type { UnknownAny } from '@card-hub/custom-types';
import { NotFoundException } from '@card-hub/domain-driven-design-application';

import type { MoveRequest } from './requests';
import { SolitaireKlondikeController } from './solitaire-klondike.controller';

const player = { id: 'player-1' };
const playerId = player.id;

/** A controller whose use cases just write down how they are called. */
function setUp() {
  const calls: unknown[] = [];
  const useCases: UnknownAny = [
    'getGameInProgress',
    'startGame',
    'abandonGame',
    'drawFromStock',
    'recycleWaste',
    'moveWasteToColumn',
    'moveWasteToFoundation',
    'moveColumnToColumn',
    'moveColumnToFoundation',
    'moveFoundationToColumn',
    'restartGame',
    'finishGame',
    'undoMove',
  ].map(name => ({
    execute: async (input: unknown) => {
      calls.push([name, input]);
    },
  }));

  return {
    calls,
    controller: new SolitaireKlondikeController(
      ...(useCases as ConstructorParameters<typeof SolitaireKlondikeController>),
    ),
  };
}

const waste = { type: 'waste' } as const;
const foundation = { type: 'foundation' } as const;
const hearts = { type: 'foundation', suit: 'hearts' } as const;
const column = (index: number) => ({ type: 'column', index }) as const;

describe('SolitaireKlondikeController', () => {
  test('acts on behalf of the current user', async () => {
    const { calls, controller } = setUp();

    await controller.start(player, { drawCount: 3 });
    await controller.draw(player);
    await controller.recycle(player);
    await controller.restart(player);
    await controller.finish(player);
    await controller.undo(player);
    await controller.abandon(player);

    assert.deepEqual(calls, [
      ['startGame', { playerId, drawCount: 3 }],
      ['drawFromStock', { playerId }],
      ['recycleWaste', { playerId }],
      ['restartGame', { playerId }],
      ['finishGame', { playerId }],
      ['undoMove', { playerId }],
      ['abandonGame', { playerId }],
    ]);
  });

  test('does not find a game when there is none in progress', async () => {
    await assert.rejects(setUp().controller.get(player), NotFoundException);
  });

  const moves: [MoveRequest, string, object][] = [
    [{ from: waste, to: column(4) }, 'moveWasteToColumn', { columnIndex: 4 }],
    [{ from: waste, to: foundation }, 'moveWasteToFoundation', {}],
    [
      { from: column(2), to: column(5), amount: 3 },
      'moveColumnToColumn',
      { fromColumnIndex: 2, toColumnIndex: 5, amount: 3 },
    ],
    [
      { from: column(0), to: column(1) },
      'moveColumnToColumn',
      { fromColumnIndex: 0, toColumnIndex: 1, amount: undefined },
    ],
    [{ from: column(6), to: foundation, amount: 1 }, 'moveColumnToFoundation', { columnIndex: 6 }],
    [{ from: hearts, to: column(0) }, 'moveFoundationToColumn', { suit: 'hearts', columnIndex: 0 }],
  ];

  for (const [body, useCase, input] of moves) {
    test(`moves ${JSON.stringify(body)}`, async () => {
      const { calls, controller } = setUp();

      await controller.move(player, body);

      assert.deepEqual(calls, [[useCase, { playerId, ...input }]]);
    });
  }

  test('rejects impossible moves', async () => {
    const { calls, controller } = setUp();

    for (const body of [
      { from: hearts, to: foundation },
      { from: column(0), to: foundation, amount: 2 },
      { from: waste, to: column(0), amount: 2 },
    ]) {
      await assert.rejects(controller.move(player, body), BadRequestException);
    }
    assert.deepEqual(calls, []);
  });
});
