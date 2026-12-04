import { statfs } from 'node:fs/promises';
import { UnknownAny } from '@card-games/custom-types';
import { DATABASE_CONNECTION } from '@card-games/database';
import { Controller, Get, Inject } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  HealthCheck,
  HealthCheckService,
  HealthIndicatorService,
  MemoryHealthIndicator,
} from '@nestjs/terminus';
import { Kysely, sql } from 'kysely';

import { APP_CONFIG, AppConfig } from './app.config';

@ApiTags('Health Check')
@Controller('healthcheck')
export class HealthCheckController {
  constructor(
    @Inject(APP_CONFIG)
    private readonly config: AppConfig,
    @Inject(DATABASE_CONNECTION)
    private readonly database: Kysely<UnknownAny>,

    @Inject(HealthCheckService)
    private readonly healthCheck: HealthCheckService,
    @Inject(HealthIndicatorService)
    private readonly healthIndicator: HealthIndicatorService,
    @Inject(MemoryHealthIndicator)
    private readonly memory: MemoryHealthIndicator,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiOkResponse({
    description: 'Health check result (all checks up)',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['ok', 'error'], example: 'ok' },
        info: { type: 'object', additionalProperties: true },
        error: { type: 'object', additionalProperties: true },
        details: { type: 'object', additionalProperties: true },
        version: { type: 'string', example: '0.1.0' },
      },
    },
  })
  @ApiServiceUnavailableResponse({
    description: 'One or more health checks failed',
  })
  @HealthCheck()
  execute() {
    return this.healthCheck
      .check([
        () => this.memory.checkHeap('memory_heap', 300 * 1024 * 1024),
        () => this.checkDisk(),
        () => this.checkInternetAccess(),
        () => this.checkDatabase(),
      ])
      .then(stats => {
        return {
          ...stats,
          version: this.config.version,
        };
      })
      .catch(error => {
        return {
          ...error.response,
          version: this.config.version,
        };
      });
  }

  private async checkDisk() {
    const ind = this.healthIndicator.check('disk');
    const { bsize, blocks, bfree } = await statfs(process.platform === 'win32' ? 'C:\\' : '/');
    const size = bsize * blocks;
    const free = bsize * bfree;
    const usedPct = 1 - free / size;

    const details = {
      freeGB: +(free / 1024 ** 3).toFixed(1),
      totalGB: +(size / 1024 ** 3).toFixed(1),
      usedPct: +usedPct.toFixed(3), // number, no string
    };

    return usedPct > 0.95 ? ind.down(details) : ind.up(details);
  }

  private async checkInternetAccess() {
    const ind = this.healthIndicator.check('internet_access');
    try {
      const r = await fetch('https://www.google.com', { method: 'HEAD' });
      return r.ok ? ind.up() : ind.down({ httpStatus: r.status });
    } catch (error) {
      return ind.down({ message: 'sin red' });
    }
  }

  private async checkDatabase() {
    const ind = this.healthIndicator.check('database');
    try {
      await sql`select 1`.execute(this.database);
      return ind.up();
    } catch (error) {
      return ind.down({ message: 'DB unreachable' });
    }
  }
}
