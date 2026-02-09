// frontend/src/hooks/useDispatchManager.ts
import { useReducer, useCallback } from 'react';
import { dispatchReducer, DispatchAction } from './dispatch/dispatchReducer';
import { Solution } from '@shared/types';
import { useDispatchStore } from '../store/useDispatchStore';

export function useDispatchManager(initialSolution: Solution) {
  const [state, dispatch] = useReducer(dispatchReducer, initialSolution);
  const setDirty = useDispatchStore((s) => s.setDirty);

  // We wrap these in a simple object to avoid prop-drilling multiple functions
  const actions = {
    assign: (orderId: string, vehicleId: string) => {
      dispatch({ type: 'ASSIGN', orderId, vehicleId });
      setDirty(true);
      // Optimistic API Call to Redis
      fetch('/api/dispatch/assign', {
        method: 'POST',
        body: JSON.stringify({ orderId, vehicleId }),
      });
    },
    
    unassign: (orderId: string, vehicleId: string) => {
      dispatch({ type: 'UNASSIGN', orderId, vehicleId });
      setDirty(true);
      fetch('/api/dispatch/unassign', {
        method: 'POST',
        body: JSON.stringify({ orderId, vehicleId }),
      });
    },

    move: (orderId: string, fromVehicleId: string, toVehicleId: string) => {
      dispatch({ type: 'MOVE', orderId, fromVehicleId, toVehicleId });
      setDirty(true);
      fetch('/api/dispatch/move', {
        method: 'POST',
        body: JSON.stringify({ orderId, fromVehicleId, toVehicleId }),
      });
    }
  };

  return [state, actions] as const;
}