import { useActor } from "@caffeineai/core-infrastructure";
import { createActor } from "../backend";
import type {
  ActiveRoute,
  EdgeCase,
  EmergencyRequest,
  SystemState,
  User,
  Vehicle,
} from "../types/traffic";

export function useBackendService() {
  const { actor } = useActor(createActor);

  async function getSystemState(): Promise<SystemState> {
    if (!actor) throw new Error("Actor not available");
    return actor.getSystemState() as Promise<SystemState>;
  }

  async function createEmergencyRequest(
    vehicleType: string,
    vehicleId: string,
    originLat: number,
    originLng: number,
    destination: string,
  ): Promise<string> {
    if (!actor) throw new Error("Actor not available");
    return actor.createEmergencyRequest(
      vehicleType,
      vehicleId,
      originLat,
      originLng,
      destination,
    );
  }

  async function approveEmergencyRequest(
    requestId: string,
    assignedVehicleType: string,
  ): Promise<ActiveRoute | null> {
    if (!actor) throw new Error("Actor not available");
    const result = await actor.approveEmergencyRequest(
      requestId,
      assignedVehicleType,
    );
    if (result.__kind__ === "ok") return result.ok as ActiveRoute;
    console.error("Approve failed:", result.err);
    return null;
  }

  async function denyEmergencyRequest(requestId: string): Promise<boolean> {
    if (!actor) throw new Error("Actor not available");
    const result = await actor.denyEmergencyRequest(requestId);
    return result.__kind__ === "ok";
  }

  async function registerUser(
    email: string,
    passwordHash: string,
    role: string,
    idProofUrl: string,
  ): Promise<{ ok: boolean; message: string }> {
    if (!actor) throw new Error("Actor not available");
    const result = await actor.registerUser(
      email,
      passwordHash,
      role,
      idProofUrl,
    );
    if (result.__kind__ === "ok") return { ok: true, message: result.ok };
    return { ok: false, message: result.err };
  }

  async function loginUser(
    email: string,
    passwordHash: string,
  ): Promise<User | null> {
    if (!actor) throw new Error("Actor not available");
    const result = await actor.loginUser(email, passwordHash);
    return result as User | null;
  }

  async function getEdgeCases(): Promise<EdgeCase[]> {
    if (!actor) throw new Error("Actor not available");
    return actor.getEdgeCases() as Promise<EdgeCase[]>;
  }

  async function addEdgeCase(
    edgeType: string,
    location: string,
    description: string,
    lat: number,
    lng: number,
  ): Promise<string> {
    if (!actor) throw new Error("Actor not available");
    return actor.addEdgeCase(edgeType, location, description, lat, lng);
  }

  async function removeEdgeCase(id: string): Promise<boolean> {
    if (!actor) throw new Error("Actor not available");
    const result = await actor.removeEdgeCase(id);
    return result.__kind__ === "ok";
  }

  async function getVehicles(): Promise<Vehicle[]> {
    if (!actor) throw new Error("Actor not available");
    return actor.getVehicles() as Promise<Vehicle[]>;
  }

  async function getActiveRoutes(): Promise<ActiveRoute[]> {
    if (!actor) throw new Error("Actor not available");
    return actor.getActiveRoutes() as Promise<ActiveRoute[]>;
  }

  async function getEmergencyRequests(): Promise<EmergencyRequest[]> {
    if (!actor) throw new Error("Actor not available");
    return actor.getEmergencyRequests() as Promise<EmergencyRequest[]>;
  }

  return {
    getSystemState,
    createEmergencyRequest,
    approveEmergencyRequest,
    denyEmergencyRequest,
    registerUser,
    loginUser,
    getEdgeCases,
    addEdgeCase,
    removeEdgeCase,
    getVehicles,
    getActiveRoutes,
    getEmergencyRequests,
  };
}
