import { redis } from '../lib/redis';
import { sseManager } from './sse.manager';

export class ResultStreamService {

    async handleNewResult(payload: any) {
        const eventId = `evt_${Date.now()}`; // Unique ID 
        const dataString = JSON.stringify(payload);

        await redis.set('current_solution', dataString);

        // Save to Audit Log with a 30-minute expiration 
        await redis.setex(`audit:results:${eventId}`, 1800, dataString);

        // Broadcast to all live clients
        // We send the ID so the frontend can store it as 'Last-Event-ID'
        sseManager.broadcast('SOLUTION_UPDATED', payload, eventId);
    }
    async listenForResults() {
        
        while (true) {
            try {
                // 1. Consume from Redis Stream (Blocking Read)
            
                const results = await redis.xread('BLOCK', 0, 'STREAMS', 'results:stream', '$');

                if (results) {
                    const [stream, messages] = results[0];
                    for (const message of messages) {
                        const [id, fields] = message;
                        // [ 'data', '{"vehicleId":...}' ]
                        const payload = JSON.parse(fields[1]); 

                        // Update Redis Cache (Hot State)
                        const currentState = await redis.get('current_solution');
                        const solution = JSON.parse(currentState || '{}');
                        
                        const updatedAssignments = solution.assignments.map((a: any) => 
                        a.vehicle_id === payload.vehicleId ? { ...a, route: payload.newRoute } : a
                        );
                        
                        const newSolution = { ...solution, assignments: updatedAssignments };
                        await redis.set('current_solution', JSON.stringify(newSolution));

                        // Push to Frontend via SSE
                        sseManager.broadcast('SOLUTION_UPDATED', newSolution);
                    }
                }
            } catch (err) {
                console.error("Stream Read Error:", err);
                await new Promise(res => setTimeout(res, 5000)); // Cool down
            }   
        }
    }
}