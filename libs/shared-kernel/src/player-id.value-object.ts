import { Uuid } from '@card-games/domain-driven-design-domain';

export class PlayerId extends Uuid {
  // Keeps TypeScript from accepting any other Uuid as a PlayerId.
  declare protected readonly brand: 'player-id';

  static override generate(): PlayerId {
    return new PlayerId({ value: Uuid.generate().toPrimitives() });
  }

  static override fromString(value: string): PlayerId {
    return new PlayerId({ value: Uuid.fromString(value).toPrimitives() });
  }
}
