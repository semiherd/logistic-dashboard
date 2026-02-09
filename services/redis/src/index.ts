import express from 'express';
import bodyParser from 'body-parser';
import { createRedisRouter } from './routes/redis';
import Redis from 'ioredis';

const app = express();
app.use(bodyParser.json());

const redis = new Redis({ host: process.env.REDIS_HOST || '127.0.0.1', port: Number(process.env.REDIS_PORT) || 6379 });
app.use('/api', createRedisRouter({ redis }));

const port = process.env.PORT || 4500;
app.listen(port, () => console.log('redis-api listening', port));
