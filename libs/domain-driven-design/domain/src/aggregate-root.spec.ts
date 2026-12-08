import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { AggregateRoot } from './aggregate-root';
import { DomainEvent } from './domain-event';

class Renamed extends DomainEvent<{ name: string }> {
  readonly type = 'test.renamed';
}

class Player extends AggregateRoot<string, Renamed> {
  rename(name: string) {
    this.apply(new Renamed(this.id, { name }));
  }
}

const namesOf = (events: Renamed[]) => events.map(event => event.payload.name);

describe('AggregateRoot', () => {
  test('starts without events', () => {
    const player = new Player('1');

    assert.ok(!player.hasEvents());
    assert.deepEqual(player.getEvents(), []);
  });

  test('keeps the events in the order they happened', () => {
    const player = new Player('1');

    player.rename('a');
    player.rename('b');

    assert.ok(player.hasEvents());
    assert.deepEqual(namesOf(player.getEvents()), ['a', 'b']);
  });

  test('forgets the events once pulled', () => {
    const player = new Player('1');
    player.rename('a');

    assert.deepEqual(namesOf(player.pullEvents()), ['a']);
    assert.ok(!player.hasEvents());

    player.rename('b');

    assert.deepEqual(namesOf(player.pullEvents()), ['b']);
  });

  test('is isolated from the arrays it returns', () => {
    const player = new Player('1');
    player.rename('a');

    player.getEvents().pop();

    assert.equal(player.getEvents().length, 1);
  });
});
