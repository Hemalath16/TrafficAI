import { useActor } from "@caffeineai/core-infrastructure";
import { useEffect, useRef, useState } from "react";
import { createActor } from "../backend";
import { AIChatboard } from "../components/AIChatboard";
import { TrafficMap } from "../components/TrafficMap";
import { useSystemState } from "../contexts/SystemStateContext";

const VEHICLE_TYPES = [
  { value: "ambulance", label: "Ambulance" },
  { value: "fire", label: "Fire Truck" },
  { value: "vip", label: "VIP Convoy" },
  { value: "police", label: "Police Unit" },
];

const BANGALORE_LAT = 12.9716;
const BANGALORE_LNG = 77.5946;

export function EmergencyPanel() {
  const { actor } = useActor(createActor);
  const { emergencies, routes, pushNotification, refresh } = useSystemState();
  const [vehicleType, setVehicleType] = useState("ambulance");
  const [vehicleId, setVehicleId] = useState("");
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(false);
  const [locationStatus, setLocationStatus] = useState<
    "fetching" | "resolved" | "denied"
  >("fetching");
  const [userLat, setUserLat] = useState(BANGALORE_LAT);
  const [userLng, setUserLng] = useState(BANGALORE_LNG);
  const geolocationFetched = useRef(false);

  useEffect(() => {
    if (geolocationFetched.current) return;
    geolocationFetched.current = true;
    if (!navigator.geolocation) {
      setLocationStatus("denied");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLat(pos.coords.latitude);
        setUserLng(pos.coords.longitude);
        setLocationStatus("resolved");
      },
      () => {
        // fallback to Bangalore coordinates
        setUserLat(BANGALORE_LAT);
        setUserLng(BANGALORE_LNG);
        setLocationStatus("denied");
      },
      { timeout: 8000, maximumAge: 60000 },
    );
  }, []);

  const activeRoute = routes.find((r) => r.status === "active");

  async function handleRequest() {
    if (!actor || !vehicleId.trim() || !destination.trim()) return;
    setLoading(true);
    try {
      const lat = userLat;
      const lng = userLng;
      await actor.createEmergencyRequest(
        vehicleType,
        vehicleId.trim(),
        lat,
        lng,
        destination.trim(),
      );
      pushNotification({
        variant: "amber",
        title: "Emergency Request Submitted",
        message: `Vehicle ${vehicleId} (${vehicleType}) requesting route to ${destination}. Awaiting Control Panel approval.`,
      });
      setVehicleId("");
      setDestination("");
      refresh();
    } catch {
      pushNotification({
        variant: "red",
        title: "Request Failed",
        message: "Could not submit emergency request. Please retry.",
      });
    } finally {
      setLoading(false);
    }
  }

  const pending = emergencies.filter((e) => e.status === "pending");
  const approved = emergencies.filter((e) => e.status === "approved");

  return (
    <div className="flex flex-col gap-0 h-full">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 flex-1">
        {/* Left: form + status */}
        <div className="bg-card border-r border-border p-5 flex flex-col gap-5">
          <div>
            <h2 className="text-xs font-mono font-bold text-foreground tracking-widest uppercase mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
              Emergency Dispatch
            </h2>

            <div className="space-y-3">
              {/* Current Location (read-only) */}
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wide mb-1.5">
                  Current Location
                </p>
                <div
                  data-ocid="emergency-current-location"
                  aria-label="Current location coordinates"
                  className="w-full bg-muted/30 border border-border text-xs font-mono px-3 py-2 rounded-sm text-muted-foreground"
                >
                  {locationStatus === "fetching"
                    ? "Fetching..."
                    : locationStatus === "resolved"
                      ? `Lat: ${userLat.toFixed(4)}, Lng: ${userLng.toFixed(4)}`
                      : `Lat: ${userLat.toFixed(4)}, Lng: ${userLng.toFixed(4)} (fallback)`}
                </div>
              </div>

              {/* Vehicle Type */}
              <div>
                <label
                  htmlFor="em-vehicle-type"
                  className="text-xs font-mono text-muted-foreground uppercase tracking-wide block mb-1.5"
                >
                  Vehicle Type
                </label>
                <select
                  id="em-vehicle-type"
                  data-ocid="emergency-vehicle-type"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full bg-background border border-input text-foreground text-xs font-mono px-3 py-2 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {VEHICLE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Vehicle ID */}
              <div>
                <label
                  htmlFor="em-vehicle-id"
                  className="text-xs font-mono text-muted-foreground uppercase tracking-wide block mb-1.5"
                >
                  Vehicle ID
                </label>
                <input
                  id="em-vehicle-id"
                  data-ocid="emergency-vehicle-id"
                  type="text"
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                  placeholder="e.g. AMB-042"
                  className="w-full bg-background border border-input text-foreground text-xs font-mono px-3 py-2 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
                />
              </div>

              {/* Destination */}
              <div>
                <label
                  htmlFor="em-destination"
                  className="text-xs font-mono text-muted-foreground uppercase tracking-wide block mb-1.5"
                >
                  Destination
                </label>
                <input
                  id="em-destination"
                  data-ocid="emergency-destination"
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Manipal Hospital, MG Road"
                  className="w-full bg-background border border-input text-foreground text-xs font-mono px-3 py-2 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
                />
              </div>

              <button
                type="button"
                data-ocid="emergency-request-btn"
                onClick={handleRequest}
                disabled={loading || !vehicleId.trim() || !destination.trim()}
                className="w-full bg-destructive/90 text-destructive-foreground text-xs font-mono font-bold py-2.5 rounded-sm hover:bg-destructive transition-smooth disabled:opacity-40 tracking-widest uppercase"
              >
                {loading ? "Requesting..." : "Request Emergency Route"}
              </button>
            </div>
          </div>

          {/* Status counts */}
          <div className="border-t border-border pt-4">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-wide mb-3">
              Request Status
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-background border border-border rounded-sm p-3">
                <p className="text-2xl font-mono font-bold text-yellow-400">
                  {pending.length}
                </p>
                <p className="text-xs font-mono text-muted-foreground mt-0.5">
                  Pending
                </p>
              </div>
              <div className="bg-background border border-border rounded-sm p-3">
                <p className="text-2xl font-mono font-bold text-green-400">
                  {approved.length}
                </p>
                <p className="text-xs font-mono text-muted-foreground mt-0.5">
                  Approved
                </p>
              </div>
            </div>
          </div>

          {/* Active route info */}
          {activeRoute && (
            <div className="border border-destructive/30 bg-destructive/5 rounded-sm p-3">
              <p className="text-xs font-mono font-bold text-destructive uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
                Active Emergency Route
              </p>
              <p className="text-xs font-mono text-foreground">
                Vehicle:{" "}
                <span className="text-primary">{activeRoute.vehicleId}</span>
              </p>
              <p className="text-xs font-mono text-foreground mt-1">
                To:{" "}
                <span className="text-foreground">
                  {activeRoute.destination}
                </span>
              </p>
              <p className="text-xs font-mono text-muted-foreground mt-1">
                ETA: ~{Math.round(Number(activeRoute.estimatedTime) / 60)} min
              </p>
            </div>
          )}
        </div>

        {/* Center: map */}
        <div className="lg:col-span-2 flex flex-col">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
              Live Traffic Map
            </span>
          </div>
          <TrafficMap className="flex-1" highlightRouteId={activeRoute?.id} />
        </div>
      </div>

      {/* AI Chatboard */}
      <div className="border-t border-border bg-background p-4">
        <AIChatboard />
      </div>
    </div>
  );
}
