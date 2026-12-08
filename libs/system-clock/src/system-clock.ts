import { Clock } from '@card-hub/domain-driven-design-application';

export class SystemClock extends Clock {
  now(): Date {
    return new Date();
  }
}
