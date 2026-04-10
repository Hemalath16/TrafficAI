import type { ReactNode } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useSystemState } from "../contexts/SystemStateContext";
import { NotificationContainer } from "./Notification";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { currentUser, logout } = useAuth();
  const { lastUpdated } = useSystemState();

  const roleLabel =
    currentUser?.role === "control_panel"
      ? "Control Panel"
      : currentUser?.role === "traffic_police"
        ? "Traffic Police"
        : null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top nav */}
      <header className="bg-card border-b border-border shadow-sm sticky top-0 z-40">
        <div className="flex items-center gap-4 px-5 py-3">
          {/* Logo & title */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-sm bg-primary/20 border border-primary/40 flex items-center justify-center">
              <span className="text-primary text-xs font-bold font-mono">
                T
              </span>
            </div>
            <span className="text-sm font-bold font-mono text-foreground tracking-widest uppercase">
              TrafficAI
            </span>
            <span className="text-xs font-mono text-muted-foreground hidden sm:block">
              Autonomous Edge-Case Traffic Agent
            </span>
          </div>

          <div className="flex-1" />

          {/* Live indicator */}
          {lastUpdated && (
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="status-dot-active animate-pulse" />
              <span className="text-xs font-mono text-muted-foreground">
                {lastUpdated.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                  hour12: false,
                })}
              </span>
            </div>
          )}

          {/* User badge */}
          {currentUser && roleLabel && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/30 px-2.5 py-1 rounded-sm">
                <span className="status-dot-active" />
                <span className="text-xs font-mono text-primary font-semibold">
                  {roleLabel}
                </span>
                <span className="text-xs font-mono text-muted-foreground">
                  — {currentUser.email}
                </span>
              </div>
              <button
                type="button"
                data-ocid="logout-btn"
                onClick={logout}
                className="text-xs font-mono text-muted-foreground hover:text-foreground border border-border px-2.5 py-1 rounded-sm transition-smooth hover:border-border/80"
              >
                LOGOUT
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-h-0 bg-background">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border px-5 py-3 flex items-center justify-between">
        <span className="text-xs font-mono text-muted-foreground">
          &copy; {new Date().getFullYear()} TrafficAI
        </span>
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono text-muted-foreground hover:text-foreground transition-smooth"
        >
          Built with love using caffeine.ai
        </a>
      </footer>

      <NotificationContainer />
    </div>
  );
}
