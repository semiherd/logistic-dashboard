export interface Location {
  lat: number;
  lng: number;
}

export interface Vehicle {
  id: string; // external id used in frontend
  name: string;
  capacity_kg: number;
  start_location: Location;
}

export interface Order {
  id: string; // external id used in frontend
  weight_kg: number;
  location: Location;
  service_time_min: number;
}

export interface Assignment {
  vehicle_id: string;
  route: string[]; // order ids
}

export interface Solution {
  assignments: Assignment[];
}

// Redis Stream event types
export type OptimizeEvent = {
  type: 'optimize_route';
  vehicleId: string;
  timestamp: number;
};

export type ResultEvent = {
  type: 'route_optimized';
  vehicleId: string;
  route: string[]; // order ids
  timestamp: number;
};
