import { useReducer } from 'react';

type State = { unassigned: string[], assigned: Record<string, string[]> };

function dispatchReducer(state: State, action: any) {
  switch (action.type) {
    case 'ASSIGN':
      return {
        ...state,
        unassigned: state.unassigned.filter(id => id !== action.orderId),
        assigned: {
          ...state.assigned,
          [action.vehicleId]: [...(state.assigned[action.vehicleId] || []), action.orderId]
        }
      };
    // ... other complex movements
    default: return state;
  }
}

export function useDispatchActions(initialState: State) {
  const [state, dispatch] = useReducer(dispatchReducer, initialState);
  return { state, dispatch };
}