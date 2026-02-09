import { create } from 'zustand';
import { Solution, Vehicle, Order } from '@shared/types';
import { init } from 'next/dist/compiled/webpack/webpack';

export interface DispatchState {
  solution: Solution;
  vehicles: Vehicle[];
  orders: Order[];
  isOnline: boolean;
  initializeLiveUpdates: () => () => void; 
  isDirty: boolean; // Tracking "Draft" state
  assignOrder: (orderId: string, vehicleId: string) => void;
  saveToMongo: () => Promise<void>;
}

export const useDispatchStore = create<DispatchState>((set, get) => ({
  solution: { assignments: [], unassigned_orders: [] },
  isDirty: false,
  isOnline: false,
  vehicles: [],
  orders: [],
  initializeLiveUpdates: () => {
    // const eventSource = new EventSource(`${process.env.NEXT_PUBLIC_API_URL}/api/events`);
    let eventSource: EventSource | null = null;
    let reconnectTimeout: NodeJS.Timeout;

    const connect= () => {
        const url = `${process.env.NEXT_PUBLIC_API_URL}/api/events`;
        eventSource = new EventSource(url);
        eventSource.onopen = () => {
          set({ isOnline: true });
        };

        eventSource.addEventListener('SOLUTION_UPDATED', (event) => {
          const newSolution = JSON.parse(event.data);
          set({ solution: newSolution, isDirty: false }); 
        });

        eventSource.onerror = (err) => {
            set({ isOnline: false });
            eventSource?.close();
            
            // Manual exponential backoff or simple delay
            reconnectTimeout = setTimeout(() => {
              connect();
            }, 3000); 
        };
    }
    
    connect();
    return () => {
      if (eventSource) {
        eventSource.close();
        clearTimeout(reconnectTimeout);
      }
    };
  },
  assignOrder: (orderId:string, vehicleId:string) => set((state) => {
    const newUnassigned = state.solution.unassigned_orders.filter(id => id !== orderId);
    const newAssignments = [...state.solution.assignments];
    // Find or create assignment...
    return {
      solution: { assignments: newAssignments, unassigned_orders: newUnassigned },
      isDirty: true
    };
  }),
  saveToMongo: async () => {
    await fetch('/api/dispatch/save', { method: 'POST' });
    set({ isDirty: false });
  }
}));