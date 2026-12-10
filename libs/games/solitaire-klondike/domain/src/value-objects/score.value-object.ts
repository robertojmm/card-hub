import { invariant, ValueObject } from '@card-hub/domain-driven-design-domain';

/** May go below zero: undoing moves costs points, as does taking cards back from a foundation. */
export class Score extends ValueObject<{ points: number }> {
  constructor(points: number) {
    super({ points });

    invariant(`Score must be an integer: '${points}'`, Number.isSafeInteger(points));
  }

  add(points: number): Score {
    return new Score(this.props.points + points);
  }

  toPrimitives(): number {
    return this.props.points;
  }
}
