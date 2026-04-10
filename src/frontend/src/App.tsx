import { useState } from "react";
import { Layout } from "./components/Layout";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { SystemStateProvider } from "./contexts/SystemStateContext";
import { ControlPanelLogin } from "./pages/ControlPanelLogin";
import { ControlPanelPage } from "./pages/ControlPanelPage";
import { EmergencyPanel } from "./pages/EmergencyPanel";
import { TrafficPoliceLogin } from "./pages/TrafficPoliceLogin";
import { TrafficPolicePage } from "./pages/TrafficPolicePage";
import { UserPanel } from "./pages/UserPanel";
import type { ActiveTab } from "./types/traffic";

const TABS: { id: ActiveTab; label: string }[] = [
  { id: "emergency", label: "Emergencies" },
  { id: "control", label: "Control Panel" },
  { id: "police", label: "Traffic Police" },
  { id: "user", label: "User" },
];

function IndexPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("emergency");
  const { isControlPanel, isTrafficPolice } = useAuth();

  function renderTab() {
    switch (activeTab) {
      case "emergency":
        return <EmergencyPanel />;
      case "control":
        return isControlPanel() ? <ControlPanelPage /> : <ControlPanelLogin />;
      case "police":
        return isTrafficPolice() ? (
          <TrafficPolicePage />
        ) : (
          <TrafficPoliceLogin />
        );
      case "user":
        return <UserPanel />;
      default:
        return <EmergencyPanel />;
    }
  }

  return (
    <Layout>
      {/* Tab bar */}
      <div className="bg-card border-b border-border px-5">
        <div className="flex gap-0">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-ocid={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-5 py-3.5 text-xs font-mono font-semibold tracking-widest uppercase transition-smooth border-b-2 ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              {tab.id === "emergency" && (
                <span className="ml-2 inline-block w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col min-h-0 overflow-auto">
        {renderTab()}
      </div>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SystemStateProvider>
        <IndexPage />
      </SystemStateProvider>
    </AuthProvider>
  );
}
