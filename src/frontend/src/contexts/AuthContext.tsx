import { createContext, useCallback, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types/traffic";

interface AuthContextValue {
  currentUser: User | null;
  login: (user: User) => void;
  logout: () => void;
  isControlPanel: () => boolean;
  isTrafficPolice: () => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const login = useCallback((user: User) => {
    setCurrentUser(user);
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const isControlPanel = useCallback(() => {
    return currentUser?.role === "control_panel";
  }, [currentUser]);

  const isTrafficPolice = useCallback(() => {
    return currentUser?.role === "traffic_police";
  }, [currentUser]);

  return (
    <AuthContext.Provider
      value={{ currentUser, login, logout, isControlPanel, isTrafficPolice }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
