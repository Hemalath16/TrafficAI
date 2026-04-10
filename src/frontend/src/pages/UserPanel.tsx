import { AIChatboard } from "../components/AIChatboard";
import { TrafficMap } from "../components/TrafficMap";
import { useSystemState } from "../contexts/SystemStateContext";

const CONGESTION_LEVELS = [
  { route: "MG Road", level: "High", pct: 87, color: "bg-red-500" },
  {
    route: "Silk Board Junction",
    level: "Critical",
    pct: 94,
    color: "bg-red-600",
  },
  {
    route: "Outer Ring Road",
    level: "Moderate",
    pct: 52,
    color: "bg-yellow-500",
  },
  { route: "Bannerghatta Road", level: "Low", pct: 28, color: "bg-green-500" },
  {
    route: "NH-44 Bellary Road",
    level: "Moderate",
    pct: 61,
    color: "bg-yellow-500",
  },
];

export function UserPanel() {
  const { vehicles, routes, edgeCases } = useSystemState();

  const activeRoute = routes.find((r) => r.status === "active");
  const warnings = edgeCases.slice(0, 3);

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-1 lg:grid-cols-3 flex-1">
        {/* Left: info */}
        <div className="bg-card border-r border-border flex flex-col overflow-auto">
          {/* Traffic summary */}
          <div className="p-4 border-b border-border">
            <h3 className="text-xs font-mono font-bold text-foreground tracking-widest uppercase mb-3 flex items-center gap-2">
              <span className="status-dot-active" />
              Traffic Conditions
            </h3>
            <div className="space-y-2.5">
              {CONGESTION_LEVELS.map((item) => (
                <div key={item.route} data-ocid={`congestion-${item.route}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono text-foreground truncate flex-1 mr-2">
                      {item.route}
                    </span>
                    <span
                      className={`text-xs font-mono ${
                        item.level === "Critical"
                          ? "text-red-400"
                          : item.level === "High"
                            ? "text-orange-400"
                            : item.level === "Moderate"
                              ? "text-yellow-400"
                              : "text-green-400"
                      }`}
                    >
                      {item.level}
                    </span>
                  </div>
                  <div className="h-1 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active emergency alerts */}
          {activeRoute && (
            <div className="p-4 border-b border-border">
              <div className="bg-destructive/10 border border-destructive/30 rounded-sm p-3">
                <p className="text-xs font-mono font-bold text-destructive uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
                  Emergency Route Active
                </p>
                <p className="text-xs font-mono text-foreground">
                  Vehicle {activeRoute.vehicleId} en route to{" "}
                  {activeRoute.destination}
                </p>
                <p className="text-xs font-mono text-muted-foreground mt-1">
                  Please yield to emergency vehicle. Use alternate routes.
                </p>
              </div>
            </div>
          )}

          {/* Road warnings */}
          {warnings.length > 0 && (
            <div className="p-4 border-b border-border">
              <h3 className="text-xs font-mono font-bold text-foreground tracking-widest uppercase mb-3">
                Road Warnings
              </h3>
              <div className="space-y-2">
                {warnings.map((ec) => (
                  <div key={ec.id} className="flex gap-2 items-start">
                    <span className="text-yellow-400 text-xs mt-0.5">⚠</span>
                    <div>
                      <p className="text-xs font-mono text-foreground">
                        {ec.location}
                      </p>
                      <p className="text-xs font-mono text-muted-foreground">
                        {ec.edgeType} — {ec.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Nearby vehicles */}
          <div className="p-4">
            <h3 className="text-xs font-mono font-bold text-foreground tracking-widest uppercase mb-3">
              Nearby Vehicles ({vehicles.length})
            </h3>
            <div className="space-y-1">
              {vehicles.slice(0, 6).map((v) => (
                <div key={v.id} className="flex items-center gap-2 py-1">
                  <span
                    className={`status-dot ${
                      v.vehicleType === "ambulance"
                        ? "bg-red-400"
                        : v.vehicleType === "fire"
                          ? "bg-orange-400"
                          : v.vehicleType === "police"
                            ? "bg-blue-400"
                            : v.vehicleType === "vip"
                              ? "bg-purple-400"
                              : "bg-green-400"
                    }`}
                  />
                  <span className="text-xs font-mono text-foreground flex-1">
                    {v.id}
                  </span>
                  <span className="text-xs font-mono text-muted-foreground">
                    {v.vehicleType}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="lg:col-span-2 flex flex-col">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
              Live Traffic Map — User View
            </span>
            <span className="text-xs font-mono text-muted-foreground">
              📍 Using browser location
            </span>
          </div>
          <TrafficMap className="flex-1" highlightRouteId={activeRoute?.id} />
        </div>
      </div>

      <div className="border-t border-border bg-background p-4">
        <AIChatboard />
      </div>
    </div>
  );
}
