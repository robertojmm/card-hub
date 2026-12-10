import { type GetSchema, Schema } from '@card-hub/schema';

const STRICT = { additionalProperties: false };

export const PlayerStatsResponseSchema = Schema.create(Type => {
  const DrawCount = Type.Union([Type.Literal(1), Type.Literal(3)]);

  return Type.Object(
    {
      byDrawCount: Type.Array(
        Type.Object(
          {
            drawCount: DrawCount,
            played: Type.Integer({ minimum: 0, description: 'Finished games: won or abandoned' }),
            won: Type.Integer({ minimum: 0 }),
            abandoned: Type.Integer({ minimum: 0 }),
            winRate: Type.Number({ minimum: 0, maximum: 1 }),
            bestScore: Type.Optional(Type.Integer({ description: 'Of the games won' })),
            fastestWinInSeconds: Type.Optional(Type.Integer({ minimum: 0 })),
          },
          STRICT,
        ),
      ),
      recentGames: Type.Array(
        Type.Object(
          {
            id: Type.String(),
            drawCount: DrawCount,
            status: Type.Union([Type.Literal('won'), Type.Literal('abandoned')]),
            score: Type.Integer(),
            restarts: Type.Integer({
              minimum: 0,
              description: 'How many times the game was started over',
            }),
            undos: Type.Integer({ minimum: 0, description: 'How many moves were taken back' }),
            startedAt: Type.String(),
            finishedAt: Type.String(),
          },
          STRICT,
        ),
        { description: 'The last ten finished games, the most recent first' },
      ),
    },
    STRICT,
  );
});

export type PlayerStatsResponse = GetSchema<typeof PlayerStatsResponseSchema>;
