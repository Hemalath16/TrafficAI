import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Result = {
    __kind__: "ok";
    ok: string;
} | {
    __kind__: "err";
    err: string;
};
export interface EmergencyRequest {
    id: string;
    status: string;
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
    role: string;
    email: string;
    passwordHash: string;
}
export interface ActiveRoute {
    id: string;
    status: string;
    destination: string;
    origin: string;
    waypoints: Array<Waypoint>;
    estimatedTime: bigint;
    vehicleId: string;
}
export interface EdgeCase {
    id: string;
    lat: number;
    lng: number;
    edgeType: string;
    description: string;
    timestamp: bigint;
    location: string;
}
export type Result_1 = {
    __kind__: "ok";
    ok: ActiveRoute;
} | {
    __kind__: "err";
    err: string;
};
export interface Waypoint {
    lat: number;
    lng: number;
}
export interface Vehicle {
    id: string;
    lat: number;
    lng: number;
    status: string;
    vehicleType: string;
    routeId?: string;
}
export interface backendInterface {
    addEdgeCase(edgeType: string, location: string, description: string, lat: number, lng: number): Promise<string>;
    approveEmergencyRequest(requestId: string, assignedVehicleType: string): Promise<Result_1>;
    createEmergencyRequest(vehicleType: string, vehicleId: string, originLat: number, originLng: number, destination: string): Promise<string>;
    denyEmergencyRequest(requestId: string): Promise<Result>;
    getActiveRoutes(): Promise<Array<ActiveRoute>>;
    getEdgeCases(): Promise<Array<EdgeCase>>;
    getEmergencyRequests(): Promise<Array<EmergencyRequest>>;
    getSystemState(): Promise<{
        vehicles: Array<Vehicle>;
        activeRoutes: Array<ActiveRoute>;
        edgeCases: Array<EdgeCase>;
        emergencyRequests: Array<EmergencyRequest>;
    }>;
    getVehicles(): Promise<Array<Vehicle>>;
    loginUser(email: string, passwordHash: string): Promise<User | null>;
    registerUser(email: string, passwordHash: string, role: string, idProofUrl: string): Promise<Result>;
    removeEdgeCase(id: string): Promise<Result>;
}
