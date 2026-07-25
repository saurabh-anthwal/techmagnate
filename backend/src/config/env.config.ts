import dotenv from 'dotenv';
import { z } from 'zod';
import {
  DATAFORSEO_PRODUCTION_BASE_URL,
  DATAFORSEO_SANDBOX_BASE_URL,
} from '../constants/dataforseo.constant';

dotenv.config();

const envSchema = z
  .object({
    PORT: z.coerce.number().default(3000),

    NODE_ENV: z
      .enum(['development', 'production', 'test'])
      .default('development'),

    MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),

    DATAFORSEO_ENABLED: z.coerce.boolean().default(true),

    DATAFORSEO_LOGIN: z.string().default(''),

    DATAFORSEO_PASSWORD: z.string().default(''),

    DATAFORSEO_MODE: z
      .enum(['sandbox', 'production'])
      .default('sandbox'),

    DATAFORSEO_BASE_URL: z.string().url().optional(),

    REDIS_URL: z.string().default('redis://127.0.0.1:6379'),

    /** Comma-separated frontend origins, e.g. http://localhost:5173,https://app.example.com */
    CORS_ORIGIN: z.string().default(''),
  })
  .transform((env) => ({
    ...env,
    DATAFORSEO_BASE_URL:
      env.DATAFORSEO_BASE_URL ??
      (env.DATAFORSEO_MODE === 'production'
        ? DATAFORSEO_PRODUCTION_BASE_URL
        : DATAFORSEO_SANDBOX_BASE_URL),
  }));

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;