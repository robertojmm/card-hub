import * as fs from 'node:fs/promises';
import nodePath from 'node:path';

import { AppConfig } from '../app.config';
import { EnvSchema } from './environment.schema';

function loadJson(): Promise<{ version: string }> {
  return fs
    .readFile(nodePath.join(process.cwd(), 'package.json'), 'utf8')
    .then(json => JSON.parse(json))
    .catch(() => ({ version: 'unknown' }));
}

export async function loadConfig(): Promise<AppConfig> {
  const packageJson = await loadJson();

  const env = EnvSchema.validate(process.env);

  return {
    environment: env.ENV,
    version: packageJson.version,
    backendUrl: getBackendUrl(env),
    secret: env.SECRET,
    redisUrl: env.REDIS_URL,
    databaseUrl: env.DATABASE_URL,
  };
}

function getBackendUrl(env: EnvSchema): string {
  if (env.BACKEND_URL) {
    return env.BACKEND_URL;
  }
  if (env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  throw new Error('BACKEND_URL is missing');
}
