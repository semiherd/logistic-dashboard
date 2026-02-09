import type { Request, Response, NextFunction } from 'express';

const map = new Map<string, { last: number; count: number }>();

export function rateLimitWindow(maxCalls = 10, windowMs = 1000) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || 'global';
    const now = Date.now();
    const state = map.get(key) || { last: now, count: 0 };
    if (now - state.last > windowMs) {
      state.last = now;
      state.count = 1;
    } else {
      state.count += 1;
    }
    map.set(key, state);
    if (state.count > maxCalls) return res.status(429).json({ error: 'rate_limited' });
    return next();
  };
}
