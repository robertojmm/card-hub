import { DynamicModule } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { TerminusModule } from '@nestjs/terminus';
import { LoggerModule } from 'nestjs-pino';

import { AuthModule } from '@card-games/auth';
import { DatabaseModule } from '@card-games/database';
import {
  SolitaireKlondikeDemoModule,
  SolitaireKlondikeModule,
} from '@card-games/solitaire-klondike-infrastructure';
import { TemporaryStoreModule } from '@card-games/temporary-store';

import { APP_CONFIG, AppConfig } from '../app.config.js';
import { ExceptionFilter } from '../exception.filter.js';
import { HealthCheckController } from '../health-check.controller.js';
import { GamesModule } from './games/index.js';
import { HelloModule } from './hello/index.js';

export class AppModule {
  static forRoot(config: AppConfig): DynamicModule {
    return {
      module: AppModule,
      imports: [
        HelloModule.forRoot(config),

        LoggerModule.forRoot({
          pinoHttp: {
            level: config.environment === 'prod' ? 'info' : 'debug',
            transport:
              config.environment === 'prod'
                ? undefined
                : { target: 'pino-pretty', options: { singleLine: true, colorize: true } },
            redact: ['req.headers.authorization', 'req.headers.cookie'],
          },
        }),
        TerminusModule,
        AuthModule.forRoot(
          {
            secret: config.secret,
            url: config.backendUrl,
          },
          { global: true },
        ),
        DatabaseModule.forRoot(
          {
            database: config.database.name,
            user: config.database.user,
            password: config.database.password,
            host: config.database.host,
            port: config.database.port,
          },
          { global: true },
        ),
        TemporaryStoreModule.forRoot({ redisUrl: config.redisUrl }, { global: true }),
        GamesModule,
        SolitaireKlondikeModule,
        SolitaireKlondikeDemoModule,
      ],
      controllers: [HealthCheckController],
      providers: [
        {
          provide: APP_CONFIG,
          useValue: config,
        },
        {
          provide: APP_FILTER,
          useClass: ExceptionFilter,
        },
      ],
    };
  }
}
