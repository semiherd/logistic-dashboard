import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useDispatchStore } from '../store/useDispatchStore';
import L from 'leaflet';
import { VehicleRoutePath } from './VehicleRoutePath';

const orderIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3082/3082383.png',
  iconSize: [25, 25],
});

export function DispatchMap() {
    const { solution } = useDispatchStore(); 
    // any change on zustand/solution from drag-drop or optimization-worker trigger re-render

    if (!solution) 
        return <div className="h-full flex items-center justify-center">Loading Map...</div>;

    return (
        <MapContainer 
            center={[40.7128, -74.0060]} 
            zoom={11} 
            className="h-full w-full rounded-lg shadow-inner"
        >
        <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap contributors'
        />

        {/* Render Vehicles & Their Routes */}
        {solution.assignments.map((assignment: any) => (
            <div key={assignment.vehicle_id}>
            <VehicleRoutePath assignment={assignment} />          
            <Marker 
                position={[40.7128, -74.0060]} // In real app, use vehicle's current GPS
                title={assignment.vehicle_id}
            >
                <Popup>Vehicle: {assignment.vehicle_id}</Popup>
            </Marker>
            </div>
        ))}

        {/* Render Unassigned Orders */}
        {solution.unassigned_orders.map((orderId: string) => (
            <Marker 
            key={orderId} 
            position={[40.7306, -73.9352]} // Map this to your order's lat/lng
            icon={orderIcon}
            >
            <Popup>Order: {orderId} (Unassigned)</Popup>
            </Marker>
        ))}
        </MapContainer>
    );
}