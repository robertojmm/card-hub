import 'reflect-metadata';

import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import type { NestApplication } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { CamelCasePlugin, Kysely, PGliteDialect } from 'kysely';

import type { UnknownAny } from '@card-games/custom-types';
import { DATABASE_CONNECTION, type Database } from '@card-games/database';
import { GameResponseSchema } from '@card-games/solitaire-klondike-infrastructure';

import { configureApp } from '../configure-app.js';
import { AppModule } from './app.module.js';

const BACKEND_URL = 'http://localhost:3000';
const ADMIN = { email: 'admin@card-games.com', password: 'Admin1234!' };
const ANOTHER = { email: 'another@card-games.com', password: 'Another1234!', name: 'another' };

describe('Solitaire Klondike API', () => {
  let app: NestApplication;
  let url: string;
  let admin: ReturnType<typeof createClient>;
  let another: ReturnType<typeof createClient>;

  function createClient(cookie = '') {
    return async (method: 'GET' | 'POST', path = '', body?: unknown) => {
      const response = await fetch(`${url}/api/v1/solitaire-klondike/game${path}`, {
        method,
        headers: { cookie, ...(body ? { 'content-type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });

      const responseBody = (await response.json()) as UnknownAny;

      if (response.ok) {
        GameResponseSchema.validate(responseBody);
      }

      return { status: response.status, body: responseBody };
    };
  }

  async function authenticate(path: string, credentials: object) {
    const response = await fetch(`${url}/api/auth/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: BACKEND_URL },
      body: JSON.stringify(credentials),
    });
    assert.equal(response.status, 200, await response.text());

    return createClient(
      response.headers
        .getSetCookie()
        .map(cookie => cookie.split(';')[0])
        .join('; '),
    );
  }

  before(async () => {
    const db = new Kysely<Database>({
      dialect: new PGliteDialect({ pglite: await PGlite.create() }),
      plugins: [new CamelCasePlugin()],
    });
    const module = await Test.createTestingModule({
      imports: [
        AppModule.forRoot({
          environment: 'prod',
          version: 'test',
          backendUrl: BACKEND_URL,
          secret: '8f1c0e5b7a9d4c62b3e8f7a1d5c09e24',
          database: { user: '', password: '', host: 'unused', name: '', port: 0 },
        }),
      ],
    })
      .overrideProvider(DATABASE_CONNECTION)
      .useValue(db)
      .compile();

    app = module.createNestApplication<NestApplication>({ bodyParser: false, logger: false });
    configureApp(app);
    await app.listen(0);
    url = `http://localhost:${app.getHttpServer().address().port}`;

    const { id } = await db.selectFrom('user').select('id').executeTakeFirstOrThrow();
    await db
      .insertInto('invite')
      .values({
        email: ANOTHER.email,
        resent: 0,
        lastSentAt: new Date(),
        createdBy: id,
        expiresAt: new Date(Date.now() + 60_000),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as never)
      .execute();

    admin = await authenticate('sign-in/email', ADMIN);
    another = await authenticate('sign-up/email', ANOTHER);
  });

  after(() => app?.close());

  test('requires a session', async () => {
    const anonymous = createClient();

    assert.equal((await anonymous('GET')).status, 401);
    for (const path of ['/start', '/abandon', '/draw', '/recycle', '/move']) {
      assert.equal((await anonymous('POST', path)).status, 401, path);
    }
  });

  test('cannot play without a game in progress', async () => {
    const response = await another('GET');

    assert.equal(response.status, 404);
    assert.equal(response.body.error, 'NotFoundException');
    for (const path of ['/abandon', '/draw', '/recycle']) {
      assert.equal((await another('POST', path)).status, 404, path);
    }
  });

  test('plays a game', async () => {
    const started = await admin('POST', '/start');
    assert.equal(started.status, 201);
    assert.equal(started.body.status, 'in-progress');
    assert.equal(started.body.drawCount, 1);

    const drawn = await admin('POST', '/draw');
    assert.equal(drawn.status, 200);
    assert.equal(drawn.body.stockCount, 23);

    assert.deepEqual(await admin('GET'), drawn);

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
});
