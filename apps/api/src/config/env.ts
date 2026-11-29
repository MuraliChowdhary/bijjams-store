import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();
dotenv.config({ path: path.resolve(import.meta.dir, '../../../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  JWT_SECRET: z.string().min(8, 'JWT_SECRET must be at least 8 characters').default('super-secret-key'),
  RAZORPAY_KEY_ID: z.string().default('test_key_id'),
  RAZORPAY_KEY_SECRET: z.string().default('test_key_secret'),
  CLOUDFLARE_R2_BUCKET: z.string().default('prescriptions'),
  CLOUDFLARE_R2_ACCESS_KEY: z.string().default('access_key'),
  CLOUDFLARE_R2_SECRET_KEY: z.string().default('secret_key'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment variables');
}

export const env = parsed.data;
