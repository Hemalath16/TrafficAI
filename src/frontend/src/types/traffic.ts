export interface Waypoint {
  lat: number;
  lng: number;
}

export interface EmergencyRequest {
  id: string;
  status: string; // "pending" | "approved" | "denied"
  vehicleType: string;
  destination: string;
  routeId?: string;
  timestamp: bigint;
  originLat: number;
  originLng: number;
  vehicleId: string;
}

export interface User {
  id: string;
  idProofUrl: string;
  role: string; // "control_panel" | "traffic_police"
  email: string;
  passwordHash: string;
}

export interface ActiveRoute {
  id: string;
  status: string;
  destination: string;
  origin: string;
  waypoints: Waypoint[];
  estimatedTime: bigint;
  vehicleId: string;
}

export interface EdgeCase {
  id: string;
  lat: number;
  lng: number;
  edgeType: string; // "construction" | "accident" | "event" | "closure" | "weather"
  description: string;
  timestamp: bigint;
  location: string;
}

export interface Vehicle {
  id: string;
  lat: number;
  lng: number;
  status: string; // "active" | "idle" | "dispatched"
  vehicleType: string; // "ambulance" | "fire" | "police" | "vip" | "user"
  routeId?: string;
}

export interface SystemState {
  vehicles: Vehicle[];
  activeRoutes: ActiveRoute[];
  edgeCases: EdgeCase[];
  emergencyRequests: EmergencyRequest[];
}

export type NotificationVariant = "amber" | "green" | "red" | "blue";

export interface NotificationMessage {
  id: string;
  variant: NotificationVariant;
  title: string;
  message: string;
}

export type ActiveTab = "emergency" | "control" | "police" | "user";
