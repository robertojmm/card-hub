import { Controller, Get, Inject } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Kysely } from 'kysely';

import type { UnknownAny } from '@card-games/custom-types';
import { DATABASE_CONNECTION, type Database } from '@card-games/database';

import { type GamesResponse, GamesResponseSchema } from './games.response.js';

@ApiTags('games v1')
@Controller('v1/games')
export class GamesController {
  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: Kysely<Database>,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lists the games that can be played' })
  @ApiOkResponse({ schema: GamesResponseSchema.getSchema() as UnknownAny })
  list(): Promise<GamesResponse> {
    return this.db.selectFrom('game').select(['id', 'name']).orderBy('name').execute();
  }
}
