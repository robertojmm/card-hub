import { Suit } from '@card-games/playing-cards';
import { type GetSchema, Schema } from '@card-games/schema';

const STRICT = { additionalProperties: false };

export const MoveRequestSchema = Schema.create(Type => {
  const Waste = Type.Object({ type: Type.Literal('waste') }, STRICT);
  const Column = Type.Object(
    { type: Type.Literal('column'), index: Type.Integer({ minimum: 0, maximum: 6 }) },
    STRICT,
  );
  const Foundation = Type.Object({ type: Type.Literal('foundation') }, STRICT);
  const FoundationOfSuit = Type.Object(
    { type: Type.Literal('foundation'), suit: Type.Enum(Suit) },
    STRICT,
  );

  return Type.Object(
    {
      from: Type.Union([Waste, Column, FoundationOfSuit]),
      to: Type.Union([Column, Foundation]),
      amount: Type.Optional(Type.Integer({ minimum: 1, maximum: 13 })),
    },
    STRICT,
  );
});

export type MoveRequest = GetSchema<typeof MoveRequestSchema>;
