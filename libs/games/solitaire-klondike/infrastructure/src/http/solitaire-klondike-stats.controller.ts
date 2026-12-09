import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { AuthGuard, CurrentUser, type SessionUser } from '@card-hub/auth';
import type { UnknownAny } from '@card-hub/custom-types';
import { GetPlayerStatsQuery } from '@card-hub/solitaire-klondike-application';

import { type PlayerStatsResponse, PlayerStatsResponseSchema } from './responses';

@ApiTags('solitaire klondike v1')
@Controller('v1/solitaire-klondike/stats')
@UseGuards(AuthGuard)
export class SolitaireKlondikeStatsController {
  constructor(
    @Inject(GetPlayerStatsQuery)
    private readonly getPlayerStats: GetPlayerStatsQuery,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Gets the stats of the player, from their finished games' })
  @ApiOkResponse({ schema: PlayerStatsResponseSchema.getSchema() as UnknownAny })
  get(@CurrentUser() player: Pick<SessionUser, 'id'>): Promise<PlayerStatsResponse> {
    return this.getPlayerStats.execute({ playerId: player.id });
  }
}
