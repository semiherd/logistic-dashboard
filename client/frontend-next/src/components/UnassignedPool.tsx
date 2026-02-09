// frontend/src/components/UnassignedPool.tsx
import { useDispatchStore } from '../store/useDispatchStore';
import '../styles/Components.css';

export function UnassignedPool() {
  const { solution } = useDispatchStore();

  // If solution is empty, show a loader
  if (!solution) return <div className="pool-loading">Syncing...</div>;

  return (
    <div className="unassigned-container">
      {solution.unassigned_orders.length === 0 ? (
        <p className="empty-msg">All orders assigned.</p>
      ) : (
        solution.unassigned_orders.map((orderId: string) => (
          <OrderCard key={orderId} orderId={orderId} />
        ))
      )}
    </div>
  );
}

function OrderCard({ orderId }: { orderId: string }) {
  // In a real app, you'd fetch order details from a secondary store or map
  return (
    <div className="order-card high-priority">
      <div className="order-title">Order #{orderId.split('_')[1]}</div>
      <div className="order-details">Priority: High</div>
    </div>
  );
}