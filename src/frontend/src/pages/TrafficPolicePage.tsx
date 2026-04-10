import { useActor } from "@caffeineai/core-infrastructure";
import { useState } from "react";
import { createActor } from "../backend";
import { AIChatboard } from "../components/AIChatboard";
import { TrafficMap } from "../components/TrafficMap";
import { useSystemState } from "../contexts/SystemStateContext";
import type { EdgeCase } from "../types/traffic";

const EDGE_TYPES = [
  { value: "construction", label: "Road Construction" },
  { value: "accident", label: "Accident / Incident" },
  { value: "event", label: "Public Event" },
  { value: "closure", label: "Road Closure" },
  { value: "weather", label: "Weather Disruption" },
  { value: "sensor_failure", label: "Sensor Failure" },
];

const EDGE_COLORS: Record<string, string> = {
  construction: "text-yellow-400 border-yellow-500/30",
  accident: "text-red-400 border-red-500/30",
  event: "text-purple-400 border-purple-500/30",
  closure: "text-orange-400 border-orange-500/30",
  weather: "text-cyan-400 border-cyan-500/30",
  sensor_failure: "text-pink-400 border-pink-500/30",
};

export function TrafficPolicePage() {
  const { actor } = useActor(createActor);
  const { edgeCases, emergencies, routes, pushNotification, refresh } =
    useSystemState();
  const [edgeType, setEdgeType] = useState("construction");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [adding, setAdding] = useState(false);

  const activeRoute = routes.find((r) => r.status === "active");

  async function handleAddEdgeCase() {
    if (!actor || !location.trim() || !description.trim()) return;
    setAdding(true);
    try {
      const lat = 12.965 + Math.random() * 0.025;
      const lng = 77.578 + Math.random() * 0.04;
      await actor.addEdgeCase(
        edgeType,
        location.trim(),
        description.trim(),
        lat,
        lng,
      );
      pushNotification({
        variant: "amber",
        title: "Edge Case Reported",
        message: `${edgeType} at ${location}. Routing adapting.`,
      });
      setLocation("");
      setDescription("");
      refresh();
    } catch {
      pushNotification({
        variant: "red",
        title: "Error",
        message: "Failed to add edge case.",
      });
    } finally {
      setAdding(false);
    }
  }

  async function handleRemoveEdgeCase(id: string) {
    if (!actor) return;
    try {
      await actor.removeEdgeCase(id);
      refresh();
    } catch {
      // ignore
    }
  }

  const totalIncidents = emergencies.length;
  const pendingCount = emergencies.filter((e) => e.status === "pending").length;

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-1 lg:grid-cols-3 flex-1">
        {/* Left panel */}
        <div className="bg-card border-r border-border flex flex-col overflow-auto">
          {/* Stats */}
          <div className="p-4 border-b border-border grid grid-cols-3 gap-2">
            {[
              {
                label: "Incidents",
                value: totalIncidents,
                color: "text-yellow-400",
              },
              {
                label: "Edge Cases",
                value: edgeCases.length,
                color: "text-orange-400",
              },
              { label: "Pending", value: pendingCount, color: "text-red-400" },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-background border border-border rounded-sm p-2 text-center"
              >
                <p className={`text-xl font-mono font-bold ${s.color}`}>
                  {s.value}
                </p>
                <p className="text-xs font-mono text-muted-foreground mt-0.5">
                  {s.label}
                </p>
              </div>
            ))}
          </div>

          {/* Add edge case form */}
          <div className="p-4 border-b border-border">
            <h3 className="text-xs font-mono font-bold text-foreground tracking-widest uppercase mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
              Report Edge Case
            </h3>
            <div className="space-y-2.5">
              <div>
                <label
                  htmlFor="ec-type"
                  className="text-xs font-mono text-muted-foreground uppercase tracking-wide block mb-1"
                >
                  Type
                </label>
                <select
                  id="ec-type"
                  data-ocid="edge-case-type"
                  value={edgeType}
                  onChange={(e) => setEdgeType(e.target.value)}
                  className="w-full bg-background border border-input text-foreground text-xs font-mono px-3 py-2 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {EDGE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="ec-location"
                  className="text-xs font-mono text-muted-foreground uppercase tracking-wide block mb-1"
                >
                  Location
                </label>
                <input
                  id="ec-location"
                  data-ocid="edge-case-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. MG Road, Junction 12"
                  className="w-full bg-background border border-input text-foreground text-xs font-mono px-3 py-2 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
                />
              </div>
              <div>
                <label
                  htmlFor="ec-desc"
                  className="text-xs font-mono text-muted-foreground uppercase tracking-wide block mb-1"
                >
                  Description
                </label>
                <input
                  id="ec-desc"
                  data-ocid="edge-case-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description..."
                  className="w-full bg-background border border-input text-foreground text-xs font-mono px-3 py-2 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
                />
              </div>
              <button
                type="button"
                data-ocid="add-edge-case-btn"
                onClick={handleAddEdgeCase}
                disabled={adding || !location.trim() || !description.trim()}
                className="w-full bg-orange-500/20 text-orange-300 border border-orange-500/30 text-xs font-mono py-2 rounded-sm hover:bg-orange-500/30 transition-smooth disabled:opacity-40 uppercase tracking-widest"
              >
                {adding ? "Reporting..." : "Report Incident"}
              </button>
            </div>
          </div>

          {/* Active edge cases */}
          <div className="p-4 flex-1 overflow-auto">
            <h3 className="text-xs font-mono font-bold text-foreground tracking-widest uppercase mb-3">
              Active Edge Cases
            </h3>
            {edgeCases.length === 0 ? (
              <p className="text-xs font-mono text-muted-foreground">
                No active edge cases.
              </p>
            ) : (
              <div className="space-y-2">
                {edgeCases.map((ec: EdgeCase) => (
                  <div
                    key={ec.id}
                    data-ocid={`edge-case-${ec.id}`}
                    className={`bg-background border rounded-sm p-3 flex items-start gap-2 ${EDGE_COLORS[ec.edgeType] || "border-border"}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-xs font-mono font-bold ${(EDGE_COLORS[ec.edgeType] || "text-foreground").split(" ")[0]}`}
                      >
                        {ec.edgeType.toUpperCase()}
                      </p>
                      <p className="text-xs font-mono text-foreground mt-0.5 truncate">
                        {ec.location}
                      </p>
                      <p className="text-xs font-mono text-muted-foreground mt-0.5 truncate">
                        {ec.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove edge case ${ec.id}`}
                      onClick={() => handleRemoveEdgeCase(ec.id)}
                      className="text-muted-foreground hover:text-foreground text-xs shrink-0 transition-smooth"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Map */}
        <div className="lg:col-span-2 flex flex-col">
          <div className="px-4 py-3 border-b border-border">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
              Live Traffic Map — Police View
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
