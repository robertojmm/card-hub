import { Clock } from '@card-games/domain-driven-design-application';

export class SystemClock extends Clock {
  now(): Date {
    return new Date();
  }
}
