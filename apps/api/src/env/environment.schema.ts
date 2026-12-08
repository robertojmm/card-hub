import { GetSchema, Schema } from '@card-games/schema';
import { Type } from '@sinclair/typebox';

const WellKnownSchemas = {
  NonEmptyString: Type.String({ minLength: 1 }),
  NaturalNumber: Type.String({ pattern: '^[0-9]+$', minLength: 1 }),
};

export const EnvSchema = Schema.create(Type =>
  Type.Object({
    // environment
    ENV: Type.Union([Type.Literal('dev'), Type.Literal('staging'), Type.Literal('prod')]),

    // app
    BACKEND_URL: WellKnownSchemas.NonEmptyString,
    SECRET: WellKnownSchemas.NonEmptyString,

    // database
    DATABASE_USER: WellKnownSchemas.NonEmptyString,
    DATABASE_PASSWORD: WellKnownSchemas.NonEmptyString,
    DATABASE_HOST: WellKnownSchemas.NonEmptyString,
    DATABASE_NAME: WellKnownSchemas.NonEmptyString,
    DATABASE_PORT: WellKnownSchemas.NaturalNumber,

    // redis
    REDIS_URL: Type.Optional(WellKnownSchemas.NonEmptyString),
  }),
);

export type EnvSchema = GetSchema<typeof EnvSchema>;
