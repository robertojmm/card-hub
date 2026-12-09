# Card Hub

Hub for different card games, live at https://card-hub-games.vercel.app

## Games

### Klondike Solitaire

- Drawing one or three cards. Guests can play without an account (see demo mode).
- Cards are moved by dragging them, or by clicking them: they go to the best place they can.
- The API works out the legal moves, so the web never duplicates the rules.
- Hints, sound effects, score and clock.
- Dead ends are detected. A game that comes to one can be played again with the same cards: its score goes back to 0 but its clock keeps running, and it is marked as played again. Deals come from a seed that is never sent to the player.
- Stats for each player, and a leaderboard where, among ties, games played again rank behind.

Pending work is listed in [todo.md](todo.md).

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
