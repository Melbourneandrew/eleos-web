export interface Env {
  readonly DB: D1Database;
  readonly MEDIA: R2Bucket;
  readonly ASSETS: Fetcher;
  readonly LOGIN_RATE: RateLimit;
  readonly WRITE_RATE: RateLimit;
  readonly ENVIRONMENT: 'staging' | 'production';
  readonly STAGING_KEY?: string;
  readonly PLAYGROUND: Fetcher;
  readonly PLAYGROUND_KEY?: string;
  readonly SERVICE_KEY?: string;
  readonly TIMELINE_MODE: string;
}
