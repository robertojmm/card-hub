import 'reflect-metadata';
import { AUTH, type Auth } from '@card-games/auth';
import { Logger } from '@nestjs/common';
import { NestApplication, NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { toNodeHandler } from 'better-auth/node';
import { Logger as PinoLogger } from 'nestjs-pino';

import { AppModule } from './app/app.module.js';
import { AppConfig } from './app.config.js';
import { loadConfig } from './env/config.js';

async function bootstrap(getConfig: () => Promise<AppConfig>): Promise<void> {
  const config = await getConfig();

  const app = await NestFactory.create<NestApplication>(AppModule.forRoot(config), {
    bufferLogs: true,
    bodyParser: false,
  });
  app.setGlobalPrefix('api');

  const expressApp = app.getHttpAdapter().getInstance();
  const auth = app.get<Auth>(AUTH);
  expressApp.all('/api/auth/*splat', toNodeHandler(auth));

  app.useBodyParser('json');

  app.useLogger(app.get(PinoLogger));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Yomir API')
    .setDescription('Yomir documentation API')
    .setVersion('0.1.0')
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument, { useGlobalPrefix: true });
  await app.listen(3000);

  Logger.log(`Application is running on: ${await app.getUrl()}`);
}

bootstrap(loadConfig);
