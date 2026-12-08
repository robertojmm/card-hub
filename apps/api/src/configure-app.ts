import type { NestApplication } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { toNodeHandler } from 'better-auth/node';

import { AUTH, type Auth } from '@card-hub/auth';

export function configureApp(app: NestApplication): void {
  app.setGlobalPrefix('api');

  const expressApp = app.getHttpAdapter().getInstance();
  const auth = app.get<Auth>(AUTH, { strict: false });
  expressApp.all('/api/auth/*splat', toNodeHandler(auth));

  app.useBodyParser('json');

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Card Hub API')
    .setDescription('Card Hub documentation API')
    .setVersion('0.1.0')
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument, { useGlobalPrefix: true });
}
