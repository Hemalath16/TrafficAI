import { useActor } from "@caffeineai/core-infrastructure";
import { useState } from "react";
import { createActor } from "../backend";
import { AIChatboard } from "../components/AIChatboard";
import { TrafficMap } from "../components/TrafficMap";
import { useSystemState } from "../contexts/SystemStateContext";

const STATUS_COLORS: Record<string, string> = {
  pending: "text-yellow-400",
  approved: "text-green-400",
  denied: "text-red-400",
};

const STATUS_DOTS: Record<string, string> = {
  pending: "bg-yellow-400",
  approved: "bg-green-400",
  denied: "bg-red-400",
};

export function ControlPanelPage() {
  const { actor } = useActor(createActor);
  const { emergencies, vehicles, routes, pushNotification, refresh } =
    useSystemState();
  const [processing, setProcessing] = useState<string | null>(null);

  const activeRoute = routes.find((r) => r.status === "active");

  async function handleApprove(requestId: string, vehicleType: string) {
    if (!actor) return;
    setProcessing(requestId);
    try {
      const result = await actor.approveEmergencyRequest(
        requestId,
        vehicleType,
      );
      if (result.__kind__ === "ok") {
        pushNotification({
          variant: "green",
          title: "Request Approved",
          message: `Emergency route activated for vehicle type: ${vehicleType}. Map updated.`,
        });
        refresh();
      } else {
        pushNotification({
          variant: "red",
          title: "Approval Failed",
          message: result.err,
        });
      }
    } catch {
      pushNotification({
        variant: "red",
        title: "Error",
        message: "Failed to approve request.",
      });
    } finally {
      setProcessing(null);
    }
  }

  async function handleDeny(requestId: string) {
    if (!actor) return;
    setProcessing(requestId);
    try {
      await actor.denyEmergencyRequest(requestId);
      pushNotification({
        variant: "amber",
        title: "Request Denied",
        message: `Request ${requestId.slice(0, 8)} has been denied.`,
      });
      refresh();
    } catch {
      pushNotification({
        variant: "red",
        title: "Error",
        message: "Failed to deny request.",
      });
    } finally {
      setProcessing(null);
    }
  }

  const pendingRequests = emergencies.filter((e) => e.status === "pending");
  const allRequests = emergencies.slice().reverse().slice(0, 10);

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-1 lg:grid-cols-3 flex-1">
        {/* Left panel */}
        <div className="bg-card border-r border-border flex flex-col overflow-auto">
          {/* Pending approvals */}
          <div className="p-4 border-b border-border">
            <h3 className="text-xs font-mono font-bold text-foreground tracking-widest uppercase mb-3 flex items-center gap-2">
              <span
                className={`w-1.5 h-1.5 rounded-full ${pendingRequests.length > 0 ? "bg-yellow-400 animate-pulse" : "bg-muted-foreground"}`}
              />
              Pending Approvals ({pendingRequests.length})
            </h3>
            {pendingRequests.length === 0 ? (
              <p className="text-xs font-mono text-muted-foreground">
                No pending requests.
              </p>
            ) : (
              <div className="space-y-2">
                {pendingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-background border border-yellow-500/20 rounded-sm p-3"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-bold text-foreground">
                        {req.vehicleId}
                      </span>
                      <span className="badge-warning">{req.vehicleType}</span>
                    </div>
                    <p className="text-xs font-mono text-muted-foreground mb-2">
                      → {req.destination}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        data-ocid="approve-btn"
                        onClick={() => handleApprove(req.id, req.vehicleType)}
                        disabled={processing === req.id}
                        className="flex-1 bg-green-500/20 text-green-400 border border-green-500/30 text-xs font-mono py-1.5 rounded-sm hover:bg-green-500/30 transition-smooth disabled:opacity-40"
                      >
                        APPROVE
                      </button>
                      <button
                        type="button"
                        data-ocid="deny-btn"
                        onClick={() => handleDeny(req.id)}
                        disabled={processing === req.id}
                        className="flex-1 bg-red-500/10 text-red-400 border border-red-500/30 text-xs font-mono py-1.5 rounded-sm hover:bg-red-500/20 transition-smooth disabled:opacity-40"
                      >
                        DENY
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fleet overview */}
          <div className="p-4 border-b border-border flex-1">
            <h3 className="text-xs font-mono font-bold text-foreground tracking-widest uppercase mb-3">
              Fleet Status
            </h3>
            <div className="space-y-1">
              {vehicles.slice(0, 8).map((v) => (
                <div
                  key={v.id}
                  data-ocid={`vehicle-row-${v.id}`}
                  className="command-table-row flex items-center gap-3 px-2 py-1.5 rounded-sm"
                >
                  <span
                    className={`status-dot ${v.status === "active" ? "bg-green-400" : v.status === "dispatched" ? "bg-yellow-400 animate-pulse" : "bg-muted-foreground"}`}
                  />
                  <span className="text-xs font-mono text-foreground flex-1 min-w-0 truncate">
                    {v.id}
                  </span>
                  <span className="text-xs font-mono text-muted-foreground">
                    {v.vehicleType}
                  </span>
                  <span
                    className={`text-xs font-mono ${v.status === "active" ? "text-green-400" : v.status === "dispatched" ? "text-yellow-400" : "text-muted-foreground"}`}
                  >
                    {v.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Request log */}
          <div className="p-4">
            <h3 className="text-xs font-mono font-bold text-foreground tracking-widest uppercase mb-3">
              Request Log
            </h3>
            <div className="space-y-1">
              {allRequests.map((req) => (
                <div key={req.id} className="flex items-center gap-2 py-1">
                  <span
                    className={`status-dot ${STATUS_DOTS[req.status] || "bg-muted-foreground"}`}
                  />
                  <span className="text-xs font-mono text-muted-foreground flex-1 truncate">
                    {req.vehicleId}
                  </span>
                  <span
                    className={`text-xs font-mono ${STATUS_COLORS[req.status] || "text-muted-foreground"}`}
                  >
                    {req.status}
                  </span>
                </div>
              ))}
              {allRequests.length === 0 && (
                <p className="text-xs font-mono text-muted-foreground">
                  No requests yet.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="lg:col-span-2 flex flex-col">
          <div className="px-4 py-3 border-b border-border">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
              Live Traffic Map — Control View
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
