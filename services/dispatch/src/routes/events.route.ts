// services/dispatch/src/routes/events.route.ts
import { Router } from 'express';
import { sseManager } from '../services/sse.manager';
import { redis } from '../lib/redis';

const router = Router();

router.get('/api/events', async (req, res) => {
    const lastEventId = req.headers['last-event-id'];
    if(lastEventId){
        const missedData = await redis.get(`audit:results:${lastEventId}`);
        if (missedData) {
        res.write(`event: SOLUTION_UPDATED\ndata: ${missedData}\n\n`);
        }
    }
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*'); // Adjust for production security

    // Register the client with a unique ID (e.g., session or random)
    const clientId = Date.now().toString();
    sseManager.addClient(clientId, res);

    // 3. Keep the connection alive with a heartbeat every 30s
    const keepAlive = setInterval(() => {
        res.write(': keep-alive\n\n');
    }, 30000);

    req.on('close', () => clearInterval(keepAlive));
});

export default router;