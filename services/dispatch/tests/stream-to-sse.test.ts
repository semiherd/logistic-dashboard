import { ResultStreamService } from '../../src/services/resultStream.service';
import { redis } from '../../src/lib/redis';
import { sseManager } from '../../src/services/sse.manager';

vi.mock('../../src/services/sse.manager');

describe('Stream-to-Cache-to-SSE Integration', () => {
  let service: ResultStreamService;

  beforeEach(() => {
    service = new ResultStreamService();
    vi.clearAllMocks();
  });

  it('should process a stream message, update Hot State, and broadcast via SSE', async () => {
    // 1. Setup Initial Hot State in Redis
    const initialSolution = { assignments: [{ vehicle_id: 'v1', route: ['o1'] }] };
    await redis.set('current_solution', JSON.stringify(initialSolution));

    // 2. Mock a result coming from the Optimizer Worker
    const mockWorkerResult = {
      vehicleId: 'v1',
      newRoute: ['o2', 'o1'] // Worker reordered/added orders
    };

    // 3. Manually trigger the processing logic 
    // (In a real test, we might push to the actual Redis Stream)
    await service.processMessage('msg-123', JSON.stringify(mockWorkerResult));

    // 4. VERIFY: Redis Hot State was updated correctly
    const updatedState = JSON.parse(await redis.get('current_solution') || '{}');
    expect(updatedState.assignments[0].route).toEqual(['o2', 'o1']);

    // 5. VERIFY: SSE Manager broadcasted the change to the Frontend
    expect(sseManager.broadcast).toHaveBeenCalledWith(
      'SOLUTION_UPDATED',
      expect.objectContaining({
        assignments: expect.arrayContaining([
          expect.objectContaining({ vehicle_id: 'v1', route: ['o2', 'o1'] })
        ])
      })
    );
  });
});