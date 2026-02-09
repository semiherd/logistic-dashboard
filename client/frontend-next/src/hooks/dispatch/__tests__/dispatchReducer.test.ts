// frontend/src/hooks/dispatch/__tests__/dispatchReducer.test.ts
import { dispatchReducer } from '../dispatchReducer';

describe('dispatchReducer', () => {
  const initialState = {
    assignments: [{ vehicle_id: 'v1', route: [] }],
    unassigned_orders: ['o1']
  };

  it('should move an order from unassigned to a vehicle route', () => {
    const action = { type: 'ASSIGN', orderId: 'o1', vehicleId: 'v1' } as const;
    const newState = dispatchReducer(initialState, action);

    expect(newState.unassigned_orders).not.toContain('o1');
    expect(newState.assignments[0].route).toContain('o1');
  });

  it('should handle moving orders between vehicles', () => {
    const stateWithOrder = {
      assignments: [
        { vehicle_id: 'v1', route: ['o1'] },
        { vehicle_id: 'v2', route: [] }
      ],
      unassigned_orders: []
    };
    const action = { type: 'MOVE', orderId: 'o1', fromVehicleId: 'v1', toVehicleId: 'v2' } as const;
    const newState = dispatchReducer(stateWithOrder, action);

    expect(newState.assignments[0].route).toHaveLength(0);
    expect(newState.assignments[1].route).toContain('o1');
  });
});