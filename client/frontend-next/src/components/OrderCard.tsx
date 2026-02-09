export function OrderCard({ orderId }: { orderId: string }) {
  // In a real app, you'd fetch order details from a secondary store or map
  return (
    <div className="order-card high-priority">
      <div className="order-title">Order #{orderId.split('_')[1]}</div>
      <div className="order-details">Priority: High</div>
    </div>
  );
}