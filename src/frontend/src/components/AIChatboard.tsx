import { useEffect, useRef, useState } from "react";
import { useSystemState } from "../contexts/SystemStateContext";

interface Message {
  id: string;
  role: "user" | "ai";
  text: string;
  time: string;
}

function generateResponse(
  input: string,
  ctx: ReturnType<typeof useSystemState>,
): string {
  const q = input.toLowerCase();
  const pending = ctx.emergencies.filter((e) => e.status === "pending").length;
  const approved = ctx.emergencies.filter(
    (e) => e.status === "approved",
  ).length;
  const totalVehicles = ctx.vehicles.length;
  const activeRoutes = ctx.routes.filter((r) => r.status === "active").length;
  const ecCount = ctx.edgeCases.length;

  if (q.includes("status") || q.includes("overview") || q.includes("summary")) {
    return `System status: ${totalVehicles} vehicles active, ${activeRoutes} routes live, ${pending} emergency requests pending, ${ecCount} edge cases flagged. Overall traffic load: ${ecCount > 3 ? "HIGH" : ecCount > 1 ? "MODERATE" : "NORMAL"}.`;
  }
  if (
    q.includes("emergency") ||
    q.includes("ambulance") ||
    q.includes("incident")
  ) {
    if (pending > 0) {
      return `WARNING: ${pending} emergency request(s) pending approval. ${approved} route(s) currently active. Recommend immediate review in Control Panel. Priority corridors on arterial roads suggested.`;
    }
    return `No pending emergency requests. ${approved} approved route(s) active. Emergency corridors are clear for dispatch.`;
  }
  if (q.includes("congestion") || q.includes("traffic") || q.includes("flow")) {
    const hotspots = ctx.edgeCases
      .filter((e) => e.edgeType === "accident" || e.edgeType === "construction")
      .map((e) => e.location)
      .slice(0, 3);
    if (hotspots.length > 0) {
      return `Traffic congestion detected near: ${hotspots.join(", ")}. Predicted flow reduction 25-40%. Recommend rerouting via secondary corridors. ETA impact: +8-15 min.`;
    }
    return "Traffic flow is nominal across monitored corridors. No significant congestion detected. Average speed ~42 km/h. Predicted stable for next 30 minutes.";
  }
  if (q.includes("route") || q.includes("path") || q.includes("direction")) {
    if (activeRoutes > 0) {
      return `${activeRoutes} route(s) currently active. Emergency corridors have right-of-way override. Civilian traffic advised to use Ring Road and alternate expressways to reduce delay.`;
    }
    return "No active emergency routes. Standard routing applies. Suggest NH-44 and NICE Road for cross-city movement. Avoid MG Road during peak hours (17:00-20:00).";
  }
  if (
    q.includes("edge case") ||
    q.includes("construction") ||
    q.includes("event") ||
    q.includes("closure")
  ) {
    if (ecCount > 0) {
      const types = ctx.edgeCases
        .map((e) => `${e.edgeType} @ ${e.location}`)
        .join("; ");
      return `${ecCount} edge case(s) active: ${types}. Traffic Police has been notified. Dynamic rerouting is in effect for affected corridors.`;
    }
    return "No active edge cases registered. Road network operating normally. Continue monitoring for unexpected disruptions.";
  }
  if (
    q.includes("predict") ||
    q.includes("forecast") ||
    q.includes("next hour")
  ) {
    return "ML prediction model (15-min window): Congestion probability HIGH on MG Road (82%) and Silk Board junction (91%). Recommend pre-emptive signal override at Silk Board from 17:15. Expected clearance: 45 min post-intervention.";
  }
  if (q.includes("hello") || q.includes("hi") || q.includes("help")) {
    return "TrafficAI Command System online. I can assist with: traffic status, emergency routing, congestion prediction, edge case analysis, vehicle dispatch, and route optimization. What do you need?";
  }
  return `Analyzing query: "${input.slice(0, 40)}..." - Processing real-time traffic data. Current system load: ${ecCount > 2 ? "elevated" : "normal"}. ${totalVehicles} vehicles tracked, ${activeRoutes} active routes. Type "status" for a full overview.`;
}

function nowTime() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: "init",
    role: "ai",
    text: "TrafficAI Command System online. Real-time traffic analysis active. Ask me about traffic status, emergencies, congestion, routing, or predictions.",
    time: nowTime(),
  },
];

interface AIChatboardProps {
  className?: string;
}

export function AIChatboard({ className = "" }: AIChatboardProps) {
  const systemState = useSystemState();
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastScrollKey = useRef("");

  useEffect(() => {
    const key = `${messages.length}-${String(isTyping)}`;
    if (key !== lastScrollKey.current) {
      lastScrollKey.current = key;
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  });

  function handleSend() {
    const text = input.trim();
    if (!text) return;
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      time: nowTime(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);
    const delay = 600 + Math.random() * 600;
    setTimeout(() => {
      const response = generateResponse(text, systemState);
      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        role: "ai",
        text: response,
        time: nowTime(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, delay);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div
      className={`flex flex-col bg-card border border-border rounded-sm overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-muted/20">
        <span className="status-dot-active animate-pulse" />
        <span className="text-xs font-mono font-semibold text-foreground tracking-widest uppercase">
          AI Traffic Analyst
        </span>
        <span className="ml-auto text-xs font-mono text-muted-foreground">
          GPT-TF v2.4
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0 max-h-[300px]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            data-ocid={`chat-msg-${msg.role}`}
            className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`w-6 h-6 rounded-sm flex items-center justify-center text-xs font-bold shrink-0 ${
                msg.role === "ai"
                  ? "bg-primary/20 text-primary"
                  : "bg-accent/20 text-accent"
              }`}
            >
              {msg.role === "ai" ? "AI" : "U"}
            </div>
            <div className="flex flex-col gap-1 max-w-[80%]">
              <div
                className={`px-3 py-2 rounded-sm text-xs leading-relaxed ${
                  msg.role === "ai"
                    ? "bg-muted/40 text-foreground"
                    : "bg-primary/15 text-foreground"
                }`}
              >
                {msg.text}
              </div>
              <span className="text-xs text-muted-foreground font-mono px-1">
                {msg.time}
              </span>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-2.5">
            <div className="w-6 h-6 rounded-sm flex items-center justify-center text-xs font-bold shrink-0 bg-primary/20 text-primary">
              AI
            </div>
            <div className="bg-muted/40 px-3 py-2 rounded-sm flex items-center gap-1">
              <span
                className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
                style={{ animationDelay: "0ms" }}
              />
              <span
                className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
                style={{ animationDelay: "150ms" }}
              />
              <span
                className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
                style={{ animationDelay: "300ms" }}
              />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2 px-4 py-3 border-t border-border">
        <input
          data-ocid="chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask about traffic, routes, emergencies..."
          className="flex-1 bg-background border border-input text-foreground text-xs font-mono px-3 py-2 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
        />
        <button
          data-ocid="chat-send"
          type="button"
          onClick={handleSend}
          disabled={!input.trim()}
          className="bg-primary text-primary-foreground text-xs font-mono px-4 py-2 rounded-sm hover:opacity-90 disabled:opacity-40 transition-smooth"
        >
          SEND
        </button>
      </div>
    </div>
  );
}
