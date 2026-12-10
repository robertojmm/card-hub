import { Rank, Suit } from '@card-hub/playing-cards';
import { type GetSchema, Schema } from '@card-hub/schema';

const STRICT = { additionalProperties: false };

export const GameResponseSchema = Schema.create(Type => {
  const Card = Type.Object(
    { id: Type.String(), rank: Type.Enum(Rank), suit: Type.Enum(Suit) },
    STRICT,
  );
  const Column = Type.Object(
    { faceDownCount: Type.Integer({ minimum: 0 }), faceUp: Type.Array(Card) },
    STRICT,
  );
  const Foundation = Type.Object({ suit: Type.Enum(Suit), cards: Type.Array(Card) }, STRICT);
  const ColumnPlace = Type.Object({ type: Type.Literal('column'), index: Type.Integer() }, STRICT);
  const Move = Type.Object(
    {
      from: Type.Union([
        Type.Object({ type: Type.Literal('waste') }, STRICT),
        ColumnPlace,
        Type.Object({ type: Type.Literal('foundation'), suit: Type.Enum(Suit) }, STRICT),
      ]),
      to: Type.Union([ColumnPlace, Type.Object({ type: Type.Literal('foundation') }, STRICT)]),
      amount: Type.Integer({ minimum: 1 }),
    },
    STRICT,
  );

  return Type.Object(
    {
      id: Type.String(),
      status: Type.Union([
        Type.Literal('in-progress'),
        Type.Literal('won'),
        Type.Literal('abandoned'),
      ]),
      isDeadEnd: Type.Boolean({
        description: 'In progress, but impossible to win whatever the player does',
      }),
      canRestart: Type.Boolean({
        description: 'Whether the same cards can be dealt again: only at a dead end',
      }),
      canFinish: Type.Boolean({
        description:
          'Whether the cards left can be sent up at once: none face down, nor left to draw',
      }),
      canUndo: Type.Boolean({
        description: 'Whether the last move can be taken back: any made since the deal',
      }),
      restarts: Type.Integer({
        minimum: 0,
        description: 'How many times the game was started over',
      }),
      undos: Type.Integer({ minimum: 0, description: 'How many moves were taken back' }),
      score: Type.Integer(),
      drawCount: Type.Union([Type.Literal(1), Type.Literal(3)]),
      startedAt: Type.String(),
      finishedAt: Type.Optional(Type.String()),
      stockCount: Type.Integer({ minimum: 0 }),
      waste: Type.Array(Card),
      columns: Type.Array(Column, { minItems: 7, maxItems: 7 }),
      foundations: Type.Array(Foundation, { minItems: 4, maxItems: 4 }),
      hint: Type.Optional(
        Type.Union(
          [
            Type.Object({ type: Type.Literal('move'), move: Move }, STRICT),
            Type.Object({ type: Type.Literal('draw') }, STRICT),
            Type.Object({ type: Type.Literal('recycle') }, STRICT),
          ],
          { description: 'A move worth making, for a player who asks' },
        ),
      ),
      legalMoves: Type.Array(Move, {
        description:
          'Every move of cards the rules allow now, in the shape the move endpoint takes',
      }),
    },
    STRICT,
  );
});

export type GameResponse = GetSchema<typeof GameResponseSchema>;
