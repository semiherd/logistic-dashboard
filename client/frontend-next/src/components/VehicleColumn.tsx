import { useDroppable } from '@dnd-kit/core';
import { DraggableOrder } from './DraggableOrder';
import { useIntersection } from '../hooks/useIntersection';
import { useCallback, useState, useMemo } from 'react';
import '../styles/Components.css'; // Using the custom CSS we created

export function VehicleColumn({ vehicleId, route }) {
    const [isOptimizing, setIsOptimizing] = useState(false);

    // 1. D&D Logic
    const { setNodeRef: setDroppableRef, isOver } = useDroppable({
        id: vehicleId,
    });

    // 2. Intersection Observer for high-density performance
    const { ref: intersectionRef, isIntersecting } = useIntersection({ 
        threshold: 0.01, 
        rootMargin: '400px' // Increased margin for smoother scrolling
    });

    // 3. Merged Ref Callback
    const setCombinedRefs = useCallback((node: HTMLDivElement | null) => {
        if (node) {
            setDroppableRef(node);
            intersectionRef.current = node;
        }
    }, [setDroppableRef, intersectionRef]);

    // 4. Optimization Trigger (BFF -> Redis Stream)
    const handleOptimize = async () => {
        if (route.length < 2) return;
        setIsOptimizing(true);
        try {
            
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/optimize`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ vehicleId, route })
            });
            // We DON'T set setIsOptimizing(false) here. 
            // The SSE listener will update the store, and we can reset based on that.
        } catch (error) {
            console.error("Optimization trigger failed", error);
            setIsOptimizing(false);
        }
    };

    const orderList = useMemo(() => (
        isIntersecting ? (
            route.map((orderId:string) => (
                <DraggableOrder key={orderId} id={orderId} containerId={vehicleId} />
            ))
        ) : (
            <div className="placeholder-pulse" />
        )
    ), [isIntersecting, route, vehicleId]);

    return (
        <div 
            ref={setCombinedRefs}
            className={`vehicle-column ${isOver ? 'drop-target-active' : ''}`}
        >
            <div className="column-header">
                <span className="vehicle-name">{vehicleId}</span>
                <div className="header-actions">
                    <span className="count-badge">{route.length}</span>
                    <button 
                        onClick={handleOptimize}
                        disabled={isOptimizing || route.length < 2}
                        className={`btn-optimize ${isOptimizing ? 'loading' : ''}`}
                    >
                        {isOptimizing ? '...' : 'Optimize'}
                    </button>
                </div>
            </div>

            <div className="column-body">
                {orderList}
            </div>
        </div>
    );
}