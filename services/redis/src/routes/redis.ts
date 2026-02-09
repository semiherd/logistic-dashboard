import { Router } from 'express';
import type Redis from 'ioredis';
import { z } from 'zod';

export function createRedisRouter(params: { redis: Redis }) {
  const router = Router();
  const { redis } = params;

  const getSchema = z.object({ key: z.string().min(1) });
  const setSchema = z.object({ key: z.string().min(1), value: z.string().optional() });

  router.get('/get', async (req, res) => {
    const parsed = getSchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: 'invalid' });
    const { key } = parsed.data;
    const v = await redis.get(key);
    return res.json({ key, value: v });
  });

  router.post('/set', async (req, res) => {
    const parsed = setSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'invalid' });
    const { key, value } = parsed.data;
    await redis.set(key, value || '');
    return res.json({ success: true });
  });

  router.post('/xadd', async (req, res) => {
    const { stream = 'events:stream', payload } = req.body || {};
    if (!payload) return res.status(400).json({ error: 'missing payload' });
    await redis.xadd(stream, '*', 'payload', JSON.stringify(payload));
    return res.json({ success: true });
  });

  return router;
}
