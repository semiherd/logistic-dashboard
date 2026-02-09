// frontend/src/hooks/dispatch/dispatchReducer.ts
import { Solution, Assignment } from '@shared/types';

export type DispatchAction =
  | { type: 'SET_STATE'; payload: Solution }
  | { type: 'ASSIGN'; orderId: string; vehicleId: string }
  | { type: 'UNASSIGN'; orderId: string; vehicleId: string }
  | { type: 'MOVE'; orderId: string; fromVehicleId: string; toVehicleId: string };

export function dispatchReducer(state: Solution, action: DispatchAction): Solution {
  switch (action.type) {
    case 'SET_STATE':
      return action.payload;

    case 'ASSIGN':
      return {
        ...state,
        unassigned_orders: state.unassigned_orders.filter((id) => id !== action.orderId),
        assignments: state.assignments.map((a) =>
          a.vehicle_id === action.vehicleId 
            ? { ...a, route: [...a.route, action.orderId] } 
            : a
        ),
      };

    case 'UNASSIGN':
      return {
        ...state,
        unassigned_orders: [...state.unassigned_orders, action.orderId],
        assignments: state.assignments.map((a) =>
          a.vehicle_id === action.vehicleId 
            ? { ...a, route: a.route.filter((id) => id !== action.orderId) } 
            : a
        ),
      };

    case 'MOVE':
      return {
        ...state,
        assignments: state.assignments.map((a) => {
          if (a.vehicle_id === action.fromVehicleId) {
            return { ...a, route: a.route.filter((id) => id !== action.orderId) };
          }
          if (a.vehicle_id === action.toVehicleId) {
            return { ...a, route: [...a.route, action.orderId] };
          }
          return a;
        }),
      };

    default:
      return state;
  }
}