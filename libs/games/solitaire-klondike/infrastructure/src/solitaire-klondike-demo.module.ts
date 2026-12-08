import { Module } from '@nestjs/common';

import { DemoModeModule } from '@card-hub/demo-mode';
import { SolitaireKlondikeRepository } from '@card-hub/solitaire-klondike-application';
import { SystemClockModule } from '@card-hub/system-clock';
import { TemporaryStore } from '@card-hub/temporary-store';

import { DemoSolitaireKlondikeRepository } from './demo-solitaire-klondike.repository';
import { SolitaireKlondikeDemoController } from './http/solitaire-klondike-demo.controller';
import { USE_CASES } from './use-cases.providers';

@Module({
  imports: [DemoModeModule, SystemClockModule],
  controllers: [SolitaireKlondikeDemoController],
  providers: [
    {
      provide: SolitaireKlondikeRepository,
      useFactory: (store: TemporaryStore) => new DemoSolitaireKlondikeRepository(store),
      inject: [TemporaryStore],
    },
    ...USE_CASES,
  ],
})
export class SolitaireKlondikeDemoModule {}
