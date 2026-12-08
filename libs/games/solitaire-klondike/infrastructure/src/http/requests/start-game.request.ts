import { type GetSchema, Schema } from '@card-games/schema';

export const StartGameRequestSchema = Schema.create(Type =>
  Type.Object(
    { drawCount: Type.Optional(Type.Union([Type.Literal(1), Type.Literal(3)])) },
    { additionalProperties: false },
  ),
);

export type StartGameRequest = GetSchema<typeof StartGameRequestSchema>;
