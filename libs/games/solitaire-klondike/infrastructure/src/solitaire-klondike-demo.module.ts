import { Module } from '@nestjs/common';

import { DemoModeModule } from '@card-hub/demo-mode';
import { GameActionHistory, TemporaryStoreGameActionHistory } from '@card-hub/game-action-history';
import { SolitaireKlondikeRepository } from '@card-hub/solitaire-klondike-application';
import { SystemClockModule } from '@card-hub/system-clock';
import { TemporaryStore } from '@card-hub/temporary-store';

import {
  DEMO_GAME_TTL,
  DemoSolitaireKlondikeRepository,
} from './demo-solitaire-klondike.repository';
import { SolitaireKlondikeDemoController } from './http/solitaire-klondike-demo.controller';
import { USE_CASES } from './use-cases.providers';

@Module({
  imports: [DemoModeModule, SystemClockModule],
  controllers: [SolitaireKlondikeDemoController],
  providers: [
    {
      provide: GameActionHistory,
      useFactory: (store: TemporaryStore) =>
        new TemporaryStoreGameActionHistory(store, DEMO_GAME_TTL),
      inject: [TemporaryStore],
    },
    {
      provide: SolitaireKlondikeRepository,
      useFactory: (store: TemporaryStore, history: GameActionHistory) =>
        new DemoSolitaireKlondikeRepository(store, history),
      inject: [TemporaryStore, GameActionHistory],
    },
    ...USE_CASES,
  ],
})
export class SolitaireKlondikeDemoModule {}
