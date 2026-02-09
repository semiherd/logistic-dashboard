import Redis from 'ioredis';

const redisUri = process.env.REDIS_URI || 'redis://localhost:6379';

// Singleton instance
export const redis = new Redis(redisUri, {
  maxRetriesPerRequest: null, // Required for some Redis Stream operations
  reconnectOnError: (err) => {
    const targetError = 'READONLY';
    if (err.message.includes(targetError)) return true;
    return false;
  }
});

redis.on('connect', () => console.log('Dispatch Service connected to Redis'));
redis.on('error', (err) => console.error('Redis Connection Error:', err));