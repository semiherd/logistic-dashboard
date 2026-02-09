import { describe, it, expect, beforeEach } from 'vitest';
import { useDispatchStore } from '../src/store/useDispatchStore';

describe('useDispatchStore', () => {
  beforeEach(() => {
    useDispatchStore.setState({ 
        solution: { assignments: [], unassigned_orders: ['o_101'] } 
    });
  });

  it('optimistically updates the UI when assigning an order', () => {
    const store = useDispatchStore.getState();
    store.assignOrder('o_101', 'v_001');

    const updatedState = useDispatchStore.getState();
    expect(updatedState.solution.unassigned_orders).not.toContain('o_101');
    expect(updatedState.solution.assignments[0].route).toContain('o_101');
    expect(updatedState.isDirty).toBe(true);
  });
});