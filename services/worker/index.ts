// worker/index.ts
import Redis from 'ioredis';
const redis = new Redis(process.env.REDIS_URL);

async function processStream() {
  while (true) {
    // XREADGROUP to handle scaling workers
    const streams = await redis.xreadgroup('GROUP', 'workers', 'worker-1', 'BLOCK', 0, 'STREAMS', 'events:stream', '>');
    
    for (const [stream, messages] of streams) {
      for (const [id, [_, data]] of messages) {
        const event = JSON.parse(data);
        
        if (event.type === 'optimize_route') {
          console.log(`Optimizing vehicle ${event.vehicleId}...`);
          await new Promise(r => setTimeout(r, 1000)); // Simulate work
          
          // Publish result back
          await redis.xadd('results:stream', '*', 'result', JSON.stringify({
            type: 'route_optimized',
            vehicleId: event.vehicleId,
            timestamp: Date.now()
          }));
        }
        await redis.xack('events:stream', 'workers', id);
      }
    }
  }
}