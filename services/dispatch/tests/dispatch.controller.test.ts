import { DispatchController } from '../src/controllers/dispatch.controller';
import { RedisService } from '../src/services/redis.service';

describe('DispatchController', () => {
  let controller: DispatchController;
  let mockRedis: jest.Mocked<RedisService>;

  beforeEach(() => {
    mockRedis = {
      getSolution: jest.fn(),
      saveSolution: jest.fn(),
    } as any;
    controller = new DispatchController(mockRedis);
  });

  it('should move an unassigned order to a vehicle in Redis', async () => {
    const mockState = { assignments: [], unassigned_orders: ['o_101'] };
    mockRedis.getSolution.mockResolvedValue(mockState);

    const req = { body: { orderId: 'o_101', vehicleId: 'v_001' } } as any;
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() } as any;

    await controller.assignOrder(req, res);

    expect(mockRedis.saveSolution).toHaveBeenCalledWith(expect.objectContaining({
      assignments: [{ vehicle_id: 'v_001', route: ['o_101'] }],
      unassigned_orders: []
    }));
    expect(res.status).toHaveBeenCalledWith(200);
  });
});