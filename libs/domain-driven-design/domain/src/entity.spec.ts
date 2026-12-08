import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Entity } from './entity';
import { ValueObject } from './value-object';

class Id extends ValueObject<{ value: string }> {
  isEqualTo(other: Id) {
    return this.props.value === other.props.value;
  }

  toPrimitives() {
    return this.props.value;
  }
}

class Player extends Entity<Id> {}
class Dealer extends Entity<Id> {}
class Seat extends Entity<number> {}

describe('Entity', () => {
  test('is compared by the value of its id', () => {
    const player = new Player(new Id({ value: 'a' }));

    assert.ok(player.isEqualTo(new Player(new Id({ value: 'a' }))));
    assert.ok(!player.isEqualTo(new Player(new Id({ value: 'b' }))));
  });

  test('supports primitive ids', () => {
    assert.ok(new Seat(1).isEqualTo(new Seat(1)));
    assert.ok(!new Seat(1).isEqualTo(new Seat(2)));
  });

  test('differs from another type sharing the id', () => {
    assert.ok(!new Player(new Id({ value: 'a' })).isEqualTo(new Dealer(new Id({ value: 'a' }))));
  });
});
