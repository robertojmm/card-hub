export interface AppConfig {
  environment: 'dev' | 'staging' | 'prod';
  version: string;
  backendUrl: string;
  secret: string;
  redisUrl?: string;
  database: {
    user: string;
    password: string;
    host: string;
    name: string;
    port: number;
  };
}

export const APP_CONFIG = Symbol('App Config');
