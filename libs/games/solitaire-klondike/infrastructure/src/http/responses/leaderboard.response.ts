import { type GetSchema, Schema } from '@card-hub/schema';

export const LeaderboardResponseSchema = Schema.create(Type =>
  Type.Array(
    Type.Object(
      {
        position: Type.Integer({
          minimum: 1,
          description:
            'Shared by players with the same score, unless they started the game over or undid moves a different number of times',
        }),
        playerName: Type.String(),
        score: Type.Integer({ description: 'Points of the best won game, which set the position' }),
        restarts: Type.Integer({
          minimum: 0,
          description: 'How many times the game was started over',
        }),
        undos: Type.Integer({ minimum: 0, description: 'How many moves were taken back' }),
        wonAt: Type.String(),
        totalScore: Type.Integer({
          description: 'Points of every game the player has won with this draw count, added up',
        }),
      },
      { additionalProperties: false },
    ),
    { description: 'The best won game of each player, the best first' },
  ),
);

export type LeaderboardResponse = GetSchema<typeof LeaderboardResponseSchema>;
