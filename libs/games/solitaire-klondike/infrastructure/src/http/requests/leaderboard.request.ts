import { type GetSchema, Schema } from '@card-hub/schema';

export const LeaderboardRequestSchema = Schema.create(Type =>
  Type.Object(
    // Query parameters always arrive as strings.
    { drawCount: Type.Optional(Type.Union([Type.Literal('1'), Type.Literal('3')])) },
    { additionalProperties: false },
  ),
);

export type LeaderboardRequest = GetSchema<typeof LeaderboardRequestSchema>;
