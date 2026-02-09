// frontend/src/components/DispatchBoard.tsx
import { DndContext, DragEndEvent, useSensor, PointerSensor, useSensors } from '@dnd-kit/core';
import { useDispatchManager } from '../hooks/useDispatchManager';
import { VehicleColumn } from './VehicleColumn';
import { UnassignedPool } from './UnassignedPool';
import '../styles/Layout.css';
import MapWithNoSSR from './MapWithNoSSR';
import { StatusIndicator } from './StatusIndicator';

export function DispatchBoard({ initialSolution }) {
  const [state, actions] = useDispatchManager(initialSolution);
  
  // Use sensors to prevent accidental drags on clicks
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const orderId = active.id as string;
    const targetId = over.id as string; // This could be a vehicleId or the unassigned pool ID
    const sourceId = active.data.current?.containerId;

    if (sourceId === targetId) return;

    // Logic to determine which action to trigger
    if (targetId === 'unassigned-pool') {
      actions.unassign(orderId, sourceId);
    } else if (sourceId === 'unassigned-pool') {
      actions.assign(orderId, targetId);
    } else {
      actions.move(orderId, sourceId, targetId);
    }
  };

  return (
    <div className="dispatch-container">
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <section className="top-bar">
            {state.assignments.map((assignment) => (
              <VehicleColumn 
                key={assignment.vehicle_id}
                vehicleId={assignment.vehicle_id}
                route={assignment.route}
              />
            ))}
        </section>
        <div className="main-content">
            {/* Left Side Unassigned Pool */}
            <aside className="sidebar-unassigned">
              <div className="column-header">Unassigned Pool</div>
              <UnassignedPool />
            </aside>

            {/* Center/Right Map View */}
            <main className="map-viewport">
              <MapWithNoSSR />
              <StatusIndicator />
            </main>
        </div>
      </DndContext>
    </div>
  );
}