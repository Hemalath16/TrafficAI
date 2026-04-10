import { useCallback, useEffect, useRef, useState } from "react";
import { useSystemState } from "../contexts/SystemStateContext";
import type { ActiveRoute, EdgeCase, Vehicle } from "../types/traffic";

interface TrafficMapProps {
  className?: string;
  highlightRouteId?: string;
}

const VEHICLE_COLORS: Record<string, string> = {
  ambulance: "#ef4444",
  fire: "#f97316",
  vip: "#a855f7",
  police: "#3b82f6",
  user: "#22c55e",
};

const EDGE_COLORS: Record<string, string> = {
  construction: "#eab308",
  accident: "#ef4444",
  event: "#8b5cf6",
  closure: "#f97316",
  weather: "#06b6d4",
};

// Map bounds for Bangalore city center (simulated)
const MAP_BOUNDS = {
  minLat: 12.955,
  maxLat: 12.99,
  minLng: 77.575,
  maxLng: 77.62,
};

function latLngToXY(lat: number, lng: number, width: number, height: number) {
  const x =
    ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) *
    width;
  const y =
    ((MAP_BOUNDS.maxLat - lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) *
    height;
  return { x, y };
}

function getCongestionColor(density: number): string {
  if (density > 3) return "#ef4444";
  if (density > 1) return "#f97316";
  return "#22c55e";
}

export function TrafficMap({
  className = "",
  highlightRouteId,
}: TrafficMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { vehicles, routes, edgeCases } = useSystemState();
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setUserPos({ lat: 12.9716, lng: 77.5946 }), // fallback to Bangalore
      );
    }
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = "#0f0f11";
    ctx.fillRect(0, 0, W, H);

    // Draw 10x10 grid roads
    const gridLines = 10;
    const stepX = W / gridLines;
    const stepY = H / gridLines;

    // Compute congestion per column/row
    const colCounts = new Array<number>(gridLines).fill(0);
    const rowCounts = new Array<number>(gridLines).fill(0);
    for (const v of vehicles) {
      const { x, y } = latLngToXY(v.lat, v.lng, W, H);
      const col = Math.floor(x / stepX);
      const row = Math.floor(y / stepY);
      if (col >= 0 && col < gridLines) colCounts[col]++;
      if (row >= 0 && row < gridLines) rowCounts[row]++;
    }

    // Vertical roads
    for (let i = 0; i <= gridLines; i++) {
      const x = i * stepX;
      const density = colCounts[Math.min(i, gridLines - 1)];
      ctx.strokeStyle = getCongestionColor(density);
      ctx.lineWidth = density > 2 ? 3 : 2;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    // Horizontal roads
    for (let i = 0; i <= gridLines; i++) {
      const y = i * stepY;
      const density = rowCounts[Math.min(i, gridLines - 1)];
      ctx.strokeStyle = getCongestionColor(density);
      ctx.lineWidth = density > 2 ? 3 : 2;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Draw diagonal accent roads
    ctx.strokeStyle = "#1e2030";
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.3);
    ctx.lineTo(W * 0.7, H);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W * 0.2, 0);
    ctx.lineTo(W, H * 0.6);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Active route overlay
    const activeRoute =
      routes.find((r) => r.id === highlightRouteId) ||
      routes.find((r) => r.status === "active");
    if (activeRoute && activeRoute.waypoints.length >= 2) {
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 4]);
      ctx.shadowColor = "#ef444480";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      const first = latLngToXY(
        activeRoute.waypoints[0].lat,
        activeRoute.waypoints[0].lng,
        W,
        H,
      );
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i < activeRoute.waypoints.length; i++) {
        const { x, y } = latLngToXY(
          activeRoute.waypoints[i].lat,
          activeRoute.waypoints[i].lng,
          W,
          H,
        );
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
    }

    // Edge case overlays
    for (const ec of edgeCases) {
      const { x, y } = latLngToXY(ec.lat, ec.lng, W, H);
      const color = EDGE_COLORS[ec.edgeType] || "#eab308";
      ctx.fillStyle = `${color}30`;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Label
      ctx.fillStyle = color;
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(ec.edgeType.toUpperCase(), x, y - 26);
    }

    // Vehicle markers
    for (const v of vehicles) {
      const { x, y } = latLngToXY(v.lat, v.lng, W, H);
      const color = VEHICLE_COLORS[v.vehicleType] || "#94a3b8";
      ctx.fillStyle = color;
      ctx.shadowColor = `${color}80`;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // ID label
      ctx.fillStyle = "#f1f5f9";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText(v.id, x, y - 12);
    }

    // User location marker
    if (userPos) {
      const { x, y } = latLngToXY(userPos.lat, userPos.lng, W, H);
      // Only draw if within bounds
      if (x >= 0 && x <= W && y >= 0 && y <= H) {
        ctx.fillStyle = "#22c55e";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#22c55e80";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#f1f5f9";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText("YOU", x, y - 14);
      }
    }

    // Legend
    const legendItems = [
      { label: "Ambulance", color: "#ef4444" },
      { label: "Fire", color: "#f97316" },
      { label: "Police", color: "#3b82f6" },
      { label: "VIP", color: "#a855f7" },
    ];
    ctx.font = "10px monospace";
    legendItems.forEach((item, i) => {
      const lx = 12;
      const ly = H - 14 - i * 18;
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(lx, ly - 3, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "left";
      ctx.fillText(item.label, lx + 10, ly);
    });
  }, [vehicles, routes, edgeCases, userPos, highlightRouteId]);

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        draw();
      }
    });
    ro.observe(canvas.parentElement!);
    return () => ro.disconnect();
  }, [draw]);

  return (
    <div
      className={`relative w-full bg-[#0f0f11] rounded-sm overflow-hidden ${className}`}
      style={{ minHeight: 400 }}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute top-3 right-3 flex items-center gap-2 bg-card/80 backdrop-blur border border-border px-3 py-1.5 rounded-sm">
        <span className="status-dot-active animate-pulse" />
        <span className="text-xs font-mono text-muted-foreground">LIVE</span>
      </div>
    </div>
  );
}
