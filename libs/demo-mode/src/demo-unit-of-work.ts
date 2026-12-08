import { UnitOfWork } from '@card-hub/domain-driven-design-application';

export class DemoUnitOfWork extends UnitOfWork {
  run<Result>(work: () => Promise<Result>): Promise<Result> {
    return work();
  }
}
