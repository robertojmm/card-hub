import { UnitOfWork } from '@card-games/domain-driven-design-application';

export class DemoUnitOfWork extends UnitOfWork {
  run<Result>(work: () => Promise<Result>): Promise<Result> {
    return work();
  }
}
