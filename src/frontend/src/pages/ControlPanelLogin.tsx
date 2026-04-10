import { useActor } from "@caffeineai/core-infrastructure";
import { useState } from "react";
import { createActor } from "../backend";
import { useAuth } from "../contexts/AuthContext";
import { useSystemState } from "../contexts/SystemStateContext";

type Mode = "login" | "register";

async function sha256(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function ControlPanelLogin() {
  const { actor } = useActor(createActor);
  const { login } = useAuth();
  const { pushNotification } = useSystemState();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [idProof, setIdProof] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!actor) return;
    setError("");
    setLoading(true);
    try {
      const hash = await sha256(password);
      if (mode === "login") {
        const user = await actor.loginUser(email, hash);
        if (user && user.role === "control_panel") {
          login(user);
          pushNotification({
            variant: "green",
            title: "Logged In",
            message: `Welcome back, ${email}`,
          });
        } else if (user) {
          setError(
            "Access denied. This account is not authorized for Control Panel.",
          );
        } else {
          setError("Invalid credentials. Please try again.");
        }
      } else {
        if (!idProof) {
          setError("ID proof file is required.");
          setLoading(false);
          return;
        }
        const idProofUrl = `uploads/${idProof.name}`;
        const result = await actor.registerUser(
          email,
          hash,
          "control_panel",
          idProofUrl,
        );
        if (result.__kind__ === "ok") {
          pushNotification({
            variant: "green",
            title: "Registered",
            message: "Account created. You can now log in.",
          });
          setMode("login");
          setPassword("");
          setIdProof(null);
        } else {
          setError(result.err || "Registration failed.");
        }
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center bg-background py-12 px-4">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-sm bg-primary/20 border border-primary/40 mb-4">
            <span className="text-primary text-xl font-mono font-bold">CP</span>
          </div>
          <h1 className="text-lg font-mono font-bold text-foreground tracking-widest uppercase">
            Control Panel
          </h1>
          <p className="text-xs font-mono text-muted-foreground mt-1.5">
            Authorized personnel only
          </p>
        </div>

        {/* Mode toggle */}
        <div className="flex bg-muted/20 border border-border rounded-sm mb-6 p-0.5">
          {(["login", "register"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              data-ocid={`cp-mode-${m}`}
              onClick={() => {
                setMode(m);
                setError("");
              }}
              className={`flex-1 py-2 text-xs font-mono uppercase tracking-widest rounded-sm transition-smooth ${
                mode === m
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="cp-email"
              className="text-xs font-mono text-muted-foreground uppercase tracking-wide block mb-1.5"
            >
              Email
            </label>
            <input
              id="cp-email"
              data-ocid="cp-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="officer@trafficai.gov"
              className="w-full bg-background border border-input text-foreground text-xs font-mono px-3 py-2.5 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="cp-password"
              className="text-xs font-mono text-muted-foreground uppercase tracking-wide block mb-1.5"
            >
              Password
            </label>
            <input
              id="cp-password"
              data-ocid="cp-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-background border border-input text-foreground text-xs font-mono px-3 py-2.5 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
            />
          </div>

          {mode === "register" && (
            <div>
              <label
                htmlFor="cp-id-proof"
                className="text-xs font-mono text-muted-foreground uppercase tracking-wide block mb-1.5"
              >
                ID Proof
              </label>
              <input
                id="cp-id-proof"
                data-ocid="cp-id-proof"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setIdProof(e.target.files?.[0] || null)}
                className="w-full bg-background border border-input text-foreground text-xs font-mono px-3 py-2 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring file:mr-3 file:text-xs file:font-mono file:bg-primary/20 file:text-primary file:border-0 file:px-2 file:py-1 file:rounded-sm cursor-pointer"
              />
            </div>
          )}

          {error && (
            <p className="text-xs font-mono text-destructive bg-destructive/10 border border-destructive/20 px-3 py-2 rounded-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            data-ocid="cp-submit"
            disabled={loading}
            className="w-full bg-primary text-primary-foreground text-xs font-mono font-bold py-2.5 rounded-sm hover:opacity-90 disabled:opacity-40 transition-smooth uppercase tracking-widest"
          >
            {loading
              ? "Processing..."
              : mode === "login"
                ? "Access Control Panel"
                : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
