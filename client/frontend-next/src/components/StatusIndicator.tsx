// frontend/src/components/StatusIndicator.tsx
import { DispatchState, useDispatchStore } from '../store/useDispatchStore';

export function StatusIndicator() {
  const isOnline = useDispatchStore((state:DispatchState) => state.isOnline);

  return (
    <div className="fixed bottom-4 right-4 flex items-center gap-2 bg-white p-2 rounded-full shadow-lg border">
      <div className={`h-3 w-3 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
      <span className="text-xs font-bold text-gray-600">
        {isOnline ? 'LIVE' : 'OFFLINE - RECONNECTING'}
      </span>
    </div>
  );
}