import { useActor } from "@caffeineai/core-infrastructure";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { createActor } from "../backend";
import type {
  ActiveRoute,
  EdgeCase,
  EmergencyRequest,
  NotificationMessage,
  Vehicle,
} from "../types/traffic";

interface SystemStateValue {
  emergencies: EmergencyRequest[];
  edgeCases: EdgeCase[];
  routes: ActiveRoute[];
  vehicles: Vehicle[];
  lastUpdated: Date | null;
  notifications: NotificationMessage[];
  pushNotification: (n: Omit<NotificationMessage, "id">) => void;
  dismissNotification: (id: string) => void;
  refresh: () => void;
}

const SystemStateContext = createContext<SystemStateValue | null>(null);

// Simulated fallback vehicles for demo
const DEMO_VEHICLES: Vehicle[] = [
  {
    id: "AMB-01",
    lat: 12.972,
    lng: 77.594,
    status: "active",
    vehicleType: "ambulance",
  },
  {
    id: "FIRE-02",
    lat: 12.968,
    lng: 77.602,
    status: "dispatched",
    vehicleType: "fire",
  },
  {
    id: "VIP-03",
    lat: 12.976,
    lng: 77.588,
    status: "idle",
    vehicleType: "vip",
  },
  {
    id: "POL-04",
    lat: 12.963,
    lng: 77.598,
    status: "active",
    vehicleType: "police",
  },
  {
    id: "BUS-05",
    lat: 12.979,
    lng: 77.607,
    status: "active",
    vehicleType: "user",
  },
];

export function SystemStateProvider({ children }: { children: ReactNode }) {
  const { actor, isFetching } = useActor(createActor);
  const [emergencies, setEmergencies] = useState<EmergencyRequest[]>([]);
  const [edgeCases, setEdgeCases] = useState<EdgeCase[]>([]);
  const [routes, setRoutes] = useState<ActiveRoute[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>(DEMO_VEHICLES);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);
  const prevEmergenciesRef = useRef<EmergencyRequest[]>([]);

  const pushNotification = useCallback((n: Omit<NotificationMessage, "id">) => {
    const id = `notif-${Date.now()}-${Math.random()}`;
    setNotifications((prev) => [...prev, { ...n, id }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((x) => x.id !== id));
    }, 10000);
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const fetchState = useCallback(async () => {
    if (!actor || isFetching) return;
    try {
      const state = await actor.getSystemState();
      const newEmergencies = state.emergencyRequests as EmergencyRequest[];
      const newRoutes = state.activeRoutes as ActiveRoute[];
      const newEdgeCases = state.edgeCases as EdgeCase[];
      const newVehicles = state.vehicles as Vehicle[];

      // Detect newly approved requests
      const prevMap = new Map(
        prevEmergenciesRef.current.map((e) => [e.id, e.status]),
      );
      for (const req of newEmergencies) {
        const prevStatus = prevMap.get(req.id);
        if (prevStatus === "pending" && req.status === "approved") {
          pushNotification({
            variant: "green",
            title: "Emergency Route Approved",
            message: `Vehicle ${req.vehicleId} (${req.vehicleType}) → ${req.destination}`,
          });
        }
      }
      prevEmergenciesRef.current = newEmergencies;

      setEmergencies(newEmergencies);
      setRoutes(newRoutes);
      setEdgeCases(newEdgeCases);
      if (newVehicles.length > 0) setVehicles(newVehicles);
      setLastUpdated(new Date());
    } catch {
      // Silently ignore polling errors
    }
  }, [actor, isFetching, pushNotification]);

  const refresh = useCallback(() => {
    fetchState();
  }, [fetchState]);

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 3000);
    return () => clearInterval(interval);
  }, [fetchState]);

  return (
    <SystemStateContext.Provider
      value={{
        emergencies,
        edgeCases,
        routes,
        vehicles,
        lastUpdated,
        notifications,
        pushNotification,
        dismissNotification,
        refresh,
      }}
    >
      {children}
    </SystemStateContext.Provider>
  );
}

export function useSystemState() {
  const ctx = useContext(SystemStateContext);
  if (!ctx)
    throw new Error("useSystemState must be used inside SystemStateProvider");
  return ctx;
}
