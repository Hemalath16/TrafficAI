import { useEffect, useState } from "react";
import { useSystemState } from "../contexts/SystemStateContext";
import type { NotificationMessage } from "../types/traffic";

const VARIANT_STYLES: Record<string, string> = {
  amber: "border-yellow-500/50 bg-yellow-500/10 text-yellow-300",
  green: "border-green-500/50 bg-green-500/10 text-green-300",
  red: "border-red-500/50 bg-red-500/10 text-red-300",
  blue: "border-blue-500/50 bg-blue-500/10 text-blue-300",
};

const VARIANT_ICONS: Record<string, string> = {
  amber: "⚠",
  green: "✓",
  red: "🚨",
  blue: "ℹ",
};

function SingleNotification({
  n,
  onDismiss,
}: { n: NotificationMessage; onDismiss: () => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  function handleDismiss() {
    setVisible(false);
    setTimeout(onDismiss, 300);
  }

  return (
    <div
      data-ocid="notification-popup"
      className={`relative flex gap-3 p-4 rounded-sm border shadow-xl transition-all duration-300 ${
        VARIANT_STYLES[n.variant] || VARIANT_STYLES.blue
      } ${visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}
      style={{ maxWidth: 360 }}
    >
      <span className="text-lg shrink-0">{VARIANT_ICONS[n.variant]}</span>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-mono font-bold tracking-wide uppercase">
          {n.title}
        </p>
        <p className="text-xs mt-0.5 text-foreground/80 break-words">
          {n.message}
        </p>
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss notification"
        className="shrink-0 text-foreground/50 hover:text-foreground text-sm transition-smooth leading-none"
      >
        ×
      </button>
    </div>
  );
}

export function NotificationContainer() {
  const { notifications, dismissNotification } = useSystemState();

  if (notifications.length === 0) return null;

  return (
    <div
      data-ocid="notification-container"
      className="fixed top-4 right-4 z-50 flex flex-col gap-2"
    >
      {notifications.map((n) => (
        <SingleNotification
          key={n.id}
          n={n}
          onDismiss={() => dismissNotification(n.id)}
        />
      ))}
    </div>
  );
}
