import { type GetSchema, Schema } from '@card-hub/schema';

const STRICT = { additionalProperties: false };

export const GamesResponseSchema = Schema.create(Type =>
  Type.Array(Type.Object({ id: Type.String(), name: Type.String() }, STRICT)),
);

export type GamesResponse = GetSchema<typeof GamesResponseSchema>;
