import { type GetSchema, Schema } from '@card-hub/schema';

export const LeaderboardResponseSchema = Schema.create(Type =>
  Type.Array(
    Type.Object(
      {
        position: Type.Integer({
          minimum: 1,
          description: 'Shared by players with the same score',
        }),
        playerName: Type.String(),
        score: Type.Integer(),
        wonAt: Type.String(),
      },
      { additionalProperties: false },
    ),
    { description: 'The best won game of each player, the best first' },
  ),
);

export type LeaderboardResponse = GetSchema<typeof LeaderboardResponseSchema>;
