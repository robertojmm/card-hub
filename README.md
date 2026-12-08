# Card Games

Hub for different card games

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
Default admin account uses following credentials. Please make sure to change them: `admin@card-games.com:Admin1234!`

## API Documentation (Swagger)
Full API documentation can be found here: http://localhost:3000/api/docs

## Database (Postgres)

The project already includes .local.env in each application folder. This contains the necessary configurations for dev environment. Feel free to change it in case it is needed.

Default database points to `localhost:5432`.
To start database, run the following command from the repository root:
```sh
docker compose up -d
```

Migrations run automatically during application startup.

To create a future migration, run `pnpm --filter @card-games/database migrate:make  descriptive_name`. The migration files live in `libs/database/src/migrations`.

## Demo mode (Redis)
Guests can play without an account. Their games are never stored in the database: they last for an hour in Redis, whose url is set in the `REDIS_URL` environment variable.

Without that variable games are kept in memory, which is enough for dev environment but not for serverless ones.
