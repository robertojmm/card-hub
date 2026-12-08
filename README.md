# Card Hub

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
In dev environment, the default admin account uses the following credentials: `admin@card-hub.com:Admin1234!`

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

Migrations run automatically during application startup.

To create a future migration, run `pnpm --filter @card-hub/database migrate:make  descriptive_name`. The migration files live in `libs/database/src/migrations`.

## Demo mode (Redis)
Guests can play without an account. Their games are never stored in the database: they last for an hour in Redis, whose url is set in the `REDIS_URL` environment variable.

Without that variable games are kept in memory, which is enough for dev environment but not for serverless ones.

## Deployment (Vercel)
Every push to `main` deploys both the web and the API, as set in `vercel.json`. These environment variables are needed:

| Variable | Value |
|---|---|
| `ENV` | `prod` |
| `SECRET` | A long random text |
| `DATABASE_URL` | Url of a Postgres database |
| `REDIS_URL` | Url of a Redis database |
| `ADMIN_PASSWORD` | Optional |
