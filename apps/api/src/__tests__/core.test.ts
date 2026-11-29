import { describe, expect, it } from 'bun:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { Role } from '@bijjam/db';
import { redis } from '@bijjam/core';
import { env } from '../config/env';
import { createApp } from '../app';
import { authMiddleware, authorize } from '../middleware/auth';
import { AppError, errorHandler } from '../middleware/error-handler';

async function requestApp(
  app: express.Express,
  path: string,
  options: RequestInit = {}
) {
  const server = app.listen(0);
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  try {
    const res = await fetch(`http://127.0.0.1:${port}${path}`, options);
    const body = await res.json();
    return { status: res.status, body };
  } finally {
    server.close();
  }
}

describe('Checkpoint 2: Express Core & Auth', () => {
  it('resolves store domain from x-store-domain header', async () => {
    const app = createApp();
    const res1 = await requestApp(app, '/health', {
      headers: { 'x-store-domain': 'ECOPLANTIX' },
    });
    expect(res1.status).toBe(200);
    expect(res1.body.domain).toBe('ECOPLANTIX');

    const res2 = await requestApp(app, '/health', {
      headers: { 'x-store-domain': 'INVALID' },
    });
    expect(res2.status).toBe(400);
  });

  it('enforces JWT auth and RBAC roles', async () => {
    const app = express();
    app.use(express.json());
    app.get(
      '/pharmacist-only',
      authMiddleware,
      authorize(Role.PHARMACIST, Role.ADMIN),
      (_req, res) => res.json({ ok: true })
    );
    app.use(errorHandler);

    const noAuth = await requestApp(app, '/pharmacist-only');
    expect(noAuth.status).toBe(401);

    const customerToken = jwt.sign(
      { userId: 'u1', email: 'c@test.com', role: Role.CUSTOMER },
      env.JWT_SECRET
    );
    const forbidden = await requestApp(app, '/pharmacist-only', {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    expect(forbidden.status).toBe(403);

    const pharmToken = jwt.sign(
      { userId: 'u2', email: 'p@test.com', role: Role.PHARMACIST },
      env.JWT_SECRET
    );
    const allowed = await requestApp(app, '/pharmacist-only', {
      headers: { Authorization: `Bearer ${pharmToken}` },
    });
    expect(allowed.status).toBe(200);
    expect(allowed.body.ok).toBe(true);
  });

  it('handles ZodError and AppError in centralized error handler', async () => {
    const app = express();
    app.get('/zod', (_req, _res, next) => {
      try {
        z.object({ count: z.number() }).parse({ count: 'bad' });
      } catch (err) {
        next(err);
      }
    });
    app.get('/app-err', (_req, _res, next) => {
      next(new AppError('Not found', 404));
    });
    app.use(errorHandler);

    const zodRes = await requestApp(app, '/zod');
    expect(zodRes.status).toBe(400);
    expect(zodRes.body.error).toBe('Validation Error');

    const appRes = await requestApp(app, '/app-err');
    expect(appRes.status).toBe(404);
    expect(appRes.body.error).toBe('Not found');
  });

  it('falls back to fetcher in redis.getOrSet when Redis is offline', async () => {
    let calls = 0;
    const key = `test:offline:key:${Date.now()}`;
    const data = await redis.getOrSet(key, 60, async () => {
      calls += 1;
      return { ok: true };
    });
    expect(calls).toBe(1);
    expect(data).toEqual({ ok: true });
  });
});
