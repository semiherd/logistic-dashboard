import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useDispatchStore } from '../store/useDispatchStore';
import { Vehicle, Order } from '@shared/types';

// Helper to get consistent colors for vehicles
const getVehicleColor = (index: number) => {
  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];
  return colors[index % colors.length];
};

export default function MapPane() {
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const { vehicles, orders, solution } = useDispatchStore();

  useEffect(() => {
    // Initialize map
    if (!mapRef.current) {
      mapRef.current = L.map('map-container').setView([40.7128, -74.0060], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapRef.current);
      layerGroupRef.current = L.layerGroup().addTo(mapRef.current);
    }

    const map = mapRef.current;
    const layers = layerGroupRef.current;

    if (layers) {
      layers.clearLayers(); // Clean up previous markers/lines

      // 1. Draw Unassigned Orders (Gray)
      solution.unassigned_orders.forEach(orderId => {
        const order = orders.find(o => o.id === orderId);
        if (order) {
          L.circleMarker([order.location.lat, order.location.lng], {
            color: '#9ca3af',
            radius: 6
          }).bindPopup(`Order: ${order.id} (Unassigned)`).addTo(layers);
        }
      });

      // 2. Draw Vehicle Routes
      solution.assignments.forEach((assignment, idx) => {
        const vehicle = vehicles.find(v => v.id === assignment.vehicle_id);
        if (!vehicle) return;

        const color = getVehicleColor(idx);
        const routePoints: [number, number][] = [[vehicle.start_location.lat, vehicle.start_location.lng]];

        assignment.route.forEach(orderId => {
          const order = orders.find(o => o.id === orderId);
          if (order) {
            routePoints.push([order.location.lat, order.location.lng]);
            L.marker([order.location.lat, order.location.lng], {
              icon: L.divIcon({ className: 'custom-div-icon', html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%;"></div>` })
            }).addTo(layers);
          }
        });

        // Draw the path
        L.polyline(routePoints, { color, weight: 3, opacity: 0.7 }).addTo(layers);
      });
    }

    // Cleanup function for memory leaks
    return () => {
      if (map) {
        // map.remove(); // Optional: remove if you want full re-init on mount
      }
    };
  }, [solution, vehicles, orders]); // Re-render only when state changes

  return <div id="map-container" className="h-full w-full rounded-lg shadow-inner" style={{ minHeight: '400px' }} />;
}