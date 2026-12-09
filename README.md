<p align="center">
  <img src="docs/card-hub.png" alt="Card Hub" width="260" />
</p>

<h1 align="center">Card Hub</h1>

<p align="center">Hub for different card games, live at <a href="https://card-hub-games.vercel.app">card-hub-games.vercel.app</a></p>

## Features

- **Play without an account.** Guests play a demo game that lasts an hour and never reaches the database. With an account, games are kept, and they count for stats and the leaderboard.
- **Accounts** with username and password, and an admin role.
- **Stats and leaderboard** for each player and draw mode.
- **Spanish and English**, picked from the browser and changeable at any time.
- **Options** kept in the browser: card deck (three to pick from), sound, and debug tools such as an FPS overlay.
- **Works on phones**: touch drag and drop, and a layout that fits from 320 px wide.
- **Accessible**: cards can be played with the keyboard too (Enter sends them wherever they can go), and screen readers announce them.

### Klondike Solitaire

- Drawing one or three cards.
- Cards are moved by dragging them, or by clicking them: they go to the best place they can.
- The API works out the legal moves, so the web never duplicates the rules.
- Hints, sound effects, score and clock.
- Dead ends are detected. A game that comes to one can be played again with the same cards: its score goes back to 0 but its clock keeps running, and it is marked as played again. Deals come from a seed that is never sent to the player.
- Stats for each player, and a leaderboard where, among ties, games played again rank behind.

Pending work is listed in [todo.md](todo.md).

## Stack

A pnpm monorepo in TypeScript, with two apps (`apps/api`, `apps/web`) and the libraries they share (`libs`).

### API

- **[NestJS](https://nestjs.com)** on Node.js, documented with Swagger. Requests and responses are described with **[TypeBox](https://github.com/sinclairzx81/typebox)** schemas, which validate them and give their types.
- **Domain-driven design with a hexagonal architecture.** Each game is split into three libraries:
  - `domain`: the rules, with no framework at all. The game is an aggregate that keeps its invariants and records domain events.
  - `application`: use cases and queries, which only know ports such as the repository.
  - `infrastructure`: the adapters, such as the Kysely repository, the HTTP controllers and the Nest module.
- **CQRS**: actions go through the aggregate, while stats and leaderboards are SQL queries over the same table, behind a read port.
- **Unit of work** around each use case, so that saving the game and publishing its events either both happen or neither does.
- **[PostgreSQL](https://www.postgresql.org)** through **[Kysely](https://kysely.dev)**, a type-safe query builder, with migrations that run on startup. Tests use **[PGlite](https://pglite.dev)**, an actual Postgres that lives in memory.
- **[Better Auth](https://www.better-auth.com)** for accounts and sessions.
- **Redis** for guests' games, which expire on their own.
- Structured logs with **pino**, with sensitive data redacted.

### Web

- **[React](https://react.dev) 19** with **[Vite](https://vite.dev)** and **[React Router](https://reactrouter.com)**.
- **[TanStack Query](https://tanstack.com/query)** for server state, with optimistic moves: the board changes before the API answers, and goes back if the move is refused.
- **[Tailwind CSS](https://tailwindcss.com) 4** for styles.
- **[dnd-kit](https://dndkit.com)** for drag and drop, with mouse and touch.
- **[i18next](https://www.i18next.com)** for translations.
- Sounds synthesized with the **Web Audio API**, with no audio files, and animations with the **Web Animations API** and CSS.

### Tooling

- **pnpm** workspaces, with versions shared through a catalog.
- Tests with Node's own test runner (`node:test`), run through **tsx**.
- **[Biome](https://biomejs.dev)** to lint and format.
- **[Vercel](https://vercel.com)** hosts both apps, with **Neon** for Postgres and **Upstash** for Redis.

## Run API

Requires Node.js 22.20.0 & pnpm 10.34.6.

```sh
pnpm install
pnpm run start:api
```

## Run web

With the API running, start the web in another terminal. Then, open http://localhost:5173

```sh
pnpm run start:web
```

Cards come from [Public Domain Playing Cards](https://github.com/AustinGabriel/Public-Domain-and-CC0-Playing-Cards) (CC0).

## Admin account
In dev environment, the default admin account signs in with username `admin` and password `Admin1234!`.

In any other environment, its password is taken from the `ADMIN_PASSWORD` environment variable the first time the API starts. Without it, nobody can sign in as admin.

## API Documentation (Swagger)
Full API documentation can be found here: http://localhost:3000/api/docs

## Database (Postgres)

The project already includes .local.env in each application folder. This contains the necessary configurations for dev environment. Feel free to change it in case it is needed.

Default database points to `localhost:5432`.
To start database, run the following command from the repository root:
```sh
docker compose up -d
```

Migrations run automatically during application startup. Games are kept in the `game_session` table, along with their state as JSON.

To create a future migration, run `pnpm --filter @card-hub/database migrate:make  descriptive_name`. The migration files live in `libs/database/src/migrations`.

## Demo mode (Redis)
Guests can play without an account. Their games are never stored in the database: they last for an hour in Redis, whose url is set in the `REDIS_URL` environment variable.

Without that variable games are kept in memory, which is enough for dev environment but not for serverless ones.

## Versioning

Before every push, raise the minor version with `pnpm version:minor`. It updates every `package.json` and the API version, and the home page shows it.

## Deployment (Vercel)
Every push to `main` deploys both the web and the API, as set in `vercel.json`. These environment variables are needed:

| Variable | Value |
|---|---|
| `ENV` | `prod` |
| `SECRET` | A long random text |
| `DATABASE_URL` | Url of a Postgres database |
| `REDIS_URL` | Url of a Redis database |
| `ADMIN_PASSWORD` | Optional |
