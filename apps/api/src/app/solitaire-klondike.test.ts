import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import type { NestApplication } from '@nestjs/core';
import { type Kysely, sql } from 'kysely';

import type { UnknownAny } from '@card-hub/custom-types';
import type { Database } from '@card-hub/database';
import {
  GameResponseSchema,
  LeaderboardResponseSchema,
  PlayerStatsResponseSchema,
} from '@card-hub/solitaire-klondike-infrastructure';

import { callAuth, startTestApp } from './test-support/test-app.js';

const ADMIN = { username: 'admin', password: 'Admin1234!' };
const ANOTHER = {
  username: 'another',
  name: 'another',
  password: 'Another1234!',
};

describe('Solitaire Klondike API', () => {
  let app: NestApplication;
  let db: Kysely<Database>;
  let url: string;
  let admin: ReturnType<typeof createClient>;
  let another: ReturnType<typeof createClient>;

  function createClient(cookie = '', mode: 'game' | 'demo' = 'game') {
    return async (method: 'GET' | 'POST', path = '', body?: unknown) => {
      const response = await fetch(`${url}/api/v1/solitaire-klondike/${mode}${path}`, {
        method,
        headers: { cookie, ...(body ? { 'content-type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });

      const responseBody = (await response.json()) as UnknownAny;

      if (response.ok) {
        GameResponseSchema.validate(responseBody);
      }

      return {
        status: response.status,
        body: responseBody,
        setCookie: response.headers.getSetCookie(),
      };
    };
  }

  async function authenticate(path: string, credentials: object) {
    const response = await callAuth(url, path, credentials);
    assert.equal(response.status, 200, await response.text());

    return createClient(
      response.headers
        .getSetCookie()
        .map(cookie => cookie.split(';')[0])
        .join('; '),
    );
  }

  before(async () => {
    ({ app, db, url } = await startTestApp());

    admin = await authenticate('sign-in/username', ADMIN);
    another = await authenticate('sign-up/email', ANOTHER);
  });

  after(() => app?.close());

  test('is listed among the games, even for anonymous users', async () => {
    const response = await fetch(`${url}/api/v1/games`);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), [
      { id: 'solitaire-klondike', name: 'Solitaire Klondike' },
    ]);
  });

  test('requires a session', async () => {
    const anonymous = createClient();

    assert.equal((await anonymous('GET')).status, 401);
    for (const path of ['/start', '/abandon', '/draw', '/recycle', '/move', '/restart']) {
      assert.equal((await anonymous('POST', path)).status, 401, path);
    }
  });

  test('cannot play without a game in progress', async () => {
    const response = await another('GET');

    assert.equal(response.status, 404);
    assert.equal(response.body.error, 'NotFoundException');
    for (const path of ['/abandon', '/draw', '/recycle', '/restart', '/finish']) {
      assert.equal((await another('POST', path)).status, 404, path);
    }
  });

  test('plays a game', async () => {
    const started = await admin('POST', '/start');
    assert.equal(started.status, 201);
    assert.equal(started.body.status, 'in-progress');
    assert.equal(started.body.drawCount, 1);
    assert.equal(started.body.restarts, 0);
    assert.equal(started.body.canRestart, false);
    assert.equal(started.body.canFinish, false);
    assert.ok(!('seed' in started.body));

    const drawn = await admin('POST', '/draw');
    assert.equal(drawn.status, 200);
    assert.equal(drawn.body.stockCount, 23);

    assert.deepEqual((await admin('GET')).body, drawn.body);
    assert.equal(drawn.body.canUndo, true);

    const undone = await admin('POST', '/undo');
    assert.equal(undone.status, 200);
    assert.equal(undone.body.stockCount, 24);
    assert.equal(undone.body.score, -15);
    assert.equal(undone.body.undos, 1);
    assert.equal(undone.body.canUndo, false);
    assert.equal((await admin('POST', '/undo')).status, 422);
    assert.deepEqual((await admin('GET')).body, undone.body);

    const abandoned = await admin('POST', '/abandon');
    assert.equal(abandoned.status, 200);
    assert.equal(abandoned.body.status, 'abandoned');
    assert.equal((await admin('GET')).status, 404);
  });

  test('keeps the games of each player apart', async () => {
    const ofAdmin = await admin('POST', '/start', { drawCount: 3 });
    const ofAnother = await another('POST', '/start');

    await another('POST', '/draw');

    assert.notEqual(ofAdmin.body.id, ofAnother.body.id);
    assert.deepEqual((await admin('GET')).body, ofAdmin.body);
  });

  test('rejects illegal moves', async () => {
    await admin('POST', '/start');

    const recycled = await admin('POST', '/recycle');
    const moved = await admin('POST', '/move', {
      from: { type: 'foundation', suit: 'hearts' },
      to: { type: 'column', index: 0 },
    });

    for (const response of [recycled, moved]) {
      assert.equal(response.status, 422);
      assert.equal(response.body.error, 'IllegalMoveException');
    }
  });

  test('rejects malformed requests', async () => {
    assert.equal((await admin('POST', '/start', { drawCount: 2 })).status, 400);
    assert.equal((await admin('POST', '/move')).status, 400);
    assert.equal(
      (
        await admin('POST', '/move', {
          from: { type: 'column', index: 0 },
          to: { type: 'column', index: 7 },
        })
      ).status,
      400,
    );
  });

  describe('demo', () => {
    async function createGuest() {
      const { setCookie } = await createClient('', 'demo')('GET');
      const [cookie] = setCookie[0].split(';');

      return createClient(cookie, 'demo');
    }

    const countRows = async () => {
      const { rows } = await sql<UnknownAny>`
        select
          (select count(*) from "user") as users,
          (select count(*) from "session") as sessions,
          (select count(*) from "game_session") as games,
          (select count(*) from "game_action_history") as actions
      `.execute(db);

      return rows;
    };

    test('gives each guest a cookie, only once', async () => {
      const first = await createClient('', 'demo')('POST', '/start');
      assert.equal(first.status, 201);
      assert.match(
        first.setCookie[0],
        /^guest_id=[0-9a-f-]{36}; Path=[/]api; HttpOnly; SameSite=Lax$/,
      );

      const guest = createClient(first.setCookie[0].split(';')[0], 'demo');
      const next = await guest('GET');
      assert.deepEqual(next.setCookie, []);
      assert.deepEqual(next.body, first.body);
    });

    test('replaces malformed cookies', async () => {
      for (const cookie of ['guest_id=x', 'guest_id=', 'guest_id=%00']) {
        const response = await createClient(cookie, 'demo')('POST', '/start');

        assert.equal(response.status, 201, cookie);
        assert.equal(response.setCookie.length, 1, cookie);
      }
    });

    test('plays a game without leaving a trace in the database', async () => {
      const before = await countRows();
      const guest = await createGuest();

      assert.equal((await guest('GET')).status, 404);
      const started = await guest('POST', '/start', { drawCount: 3 });
      const drawn = await guest('POST', '/draw');
      assert.equal(drawn.body.id, started.body.id);
      assert.equal(drawn.body.stockCount, 21);
      assert.deepEqual((await guest('GET')).body, drawn.body);

      assert.equal((await guest('POST', '/recycle')).status, 422);
      assert.equal((await guest('POST', '/finish')).status, 422);
      assert.equal((await guest('POST', '/move')).status, 400);
      assert.deepEqual((await guest('GET')).body, drawn.body);

      const undone = await guest('POST', '/undo');
      assert.equal(undone.body.stockCount, 24);
      assert.equal(undone.body.undos, 1);
      assert.deepEqual((await guest('GET')).body, undone.body);

      assert.equal((await guest('POST', '/abandon')).body.status, 'abandoned');
      assert.equal((await guest('GET')).status, 404);
      assert.deepEqual(await countRows(), before);
    });

    test('keeps the games of each guest apart', async () => {
      const guest = await createGuest();
      const other = await createGuest();
      const started = await guest('POST', '/start');

      await other('POST', '/start');
      await other('POST', '/draw');

      assert.deepEqual((await guest('GET')).body, started.body);
    });

    test('does not let guests into the actual game', async () => {
      const { setCookie } = await createClient('', 'demo')('POST', '/start');

      assert.equal((await createClient(setCookie[0].split(';')[0])('GET')).status, 401);
    });
  });

  describe('stats and leaderboard', () => {
    async function get(path: string, cookie = '') {
      const response = await fetch(`${url}/api/v1/solitaire-klondike/${path}`, {
        headers: { cookie },
      });

      return { status: response.status, body: (await response.json()) as UnknownAny };
    }

    async function signUp(username: string) {
      const response = await callAuth(url, 'sign-up/email', {
        username,
        name: username,
        password: 'Password1234!',
      });
      assert.equal(response.status, 200, await response.text());

      return response.headers
        .getSetCookie()
        .map(cookie => cookie.split(';')[0])
        .join('; ');
    }

    test('sum up the finished games of the player', async () => {
      const cookie = await signUp('statistician');
      const player = createClient(cookie);
      await player('POST', '/start');
      await player('POST', '/abandon');
      await player('POST', '/start', { drawCount: 3 });
      await player('POST', '/start', { drawCount: 3 });

      const { status, body } = await get('stats', cookie);

      assert.equal(status, 200);
      PlayerStatsResponseSchema.validate(body);
      assert.deepEqual(
        body.byDrawCount.map(({ drawCount, played, abandoned }: UnknownAny) => [
          drawCount,
          played,
          abandoned,
        ]),
        [
          [1, 1, 1],
          [3, 1, 1],
        ],
      );
      assert.equal(body.recentGames.length, 2);
    });

    test('are only for players with an account', async () => {
      assert.equal((await get('stats')).status, 401);
    });

    test('rank the best wins, for anyone to see', async () => {
      const cookie = await signUp('champion');
      const champion = createClient(cookie);
      await champion('POST', '/start', { drawCount: 3 });
      await db
        .updateTable('gameSession')
        .set({ status: 'won', score: 1234, finishedAt: new Date() })
        .where('status', '=', 'in-progress')
        .where('mode', '=', 'draw-3')
        .where(eb =>
          eb(
            'playerId',
            '=',
            eb.selectFrom('user').select('id').where('username', '=', 'champion'),
          ),
        )
        .execute();

      const { status, body } = await get('leaderboard?drawCount=3');

      assert.equal(status, 200);
      LeaderboardResponseSchema.validate(body);
      assert.deepEqual(
        body.map(({ position, playerName, score }: UnknownAny) => ({
          position,
          playerName,
          score,
        })),
        [{ position: 1, playerName: 'champion', score: 1234 }],
      );
      assert.deepEqual((await get('leaderboard')).body, []);
      assert.equal((await get('leaderboard?drawCount=2')).status, 400);
    });
  });
});
