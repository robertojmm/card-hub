import * as fs from 'node:fs/promises';
import nodePath from 'node:path';

import { AppConfig } from '../app.config';
import { EnvSchema } from './environment.schema';

function loadJson(): Promise<{ version: string }> {
  return fs
    .readFile(nodePath.join(process.cwd(), 'package.json'), 'utf8')
    .then(json => JSON.parse(json));
}

export async function loadConfig(): Promise<AppConfig> {
  const packageJson = await loadJson();

  const env = EnvSchema.validate(process.env);

  return {
    environment: env.ENV,
    version: packageJson.version,
    backendUrl: env.BACKEND_URL,
    secret: env.SECRET,
    redisUrl: env.REDIS_URL,
    database: {
      user: env.DATABASE_USER,
      password: env.DATABASE_PASSWORD,
      host: env.DATABASE_HOST,
      name: env.DATABASE_NAME,
      port: Number(env.DATABASE_PORT),
    },
  };
}
