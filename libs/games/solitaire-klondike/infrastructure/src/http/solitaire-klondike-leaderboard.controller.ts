import { Controller, Get, Inject, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

import type { UnknownAny } from '@card-hub/custom-types';
import { SchemaValidationPipe } from '@card-hub/schema-validation-pipe';
import { GetLeaderboardQuery } from '@card-hub/solitaire-klondike-application';

import { type LeaderboardRequest, LeaderboardRequestSchema } from './requests';
import { type LeaderboardResponse, LeaderboardResponseSchema } from './responses';

@ApiTags('solitaire klondike v1')
@Controller('v1/solitaire-klondike/leaderboard')
export class SolitaireKlondikeLeaderboardController {
  constructor(
    @Inject(GetLeaderboardQuery)
    private readonly getLeaderboard: GetLeaderboardQuery,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Gets the best players, by their best won game. Open to anyone' })
  @ApiQuery({ name: 'drawCount', enum: ['1', '3'], required: false })
  @ApiOkResponse({ schema: LeaderboardResponseSchema.getSchema() as UnknownAny })
  get(
    @Query(new SchemaValidationPipe(LeaderboardRequestSchema)) query: LeaderboardRequest,
  ): Promise<LeaderboardResponse> {
    return this.getLeaderboard.execute({ drawCount: query.drawCount === '3' ? 3 : 1 });
  }
}
