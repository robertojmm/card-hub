import { invariant, ValueObject } from '@card-games/domain-driven-design-domain';

export class Score extends ValueObject<{ points: number }> {
  constructor(points: number) {
    super({ points });

    invariant(
      `Score must be a non negative integer: '${points}'`,
      Number.isSafeInteger(points) && points >= 0,
    );
  }

  /** Points may be negative, but the score never drops below zero. */
  add(points: number): Score {
    return new Score(Math.max(0, this.props.points + points));
  }

  toPrimitives(): number {
    return this.props.points;
  }
}
