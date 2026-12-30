import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("user")); } catch { return null; } });
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    if (!localStorage.getItem("token")) { setChecking(false); return; }
    api.get("/auth/me").then(r => { setUser(r.data.user); localStorage.setItem("user", JSON.stringify(r.data.user)); })
      .catch(() => logout()).finally(() => setChecking(false));
  }, []);
  function saveSession(token, userData) {
    localStorage.setItem("token", token); localStorage.setItem("user", JSON.stringify(userData)); setUser(userData);
  }
  function logout() { localStorage.removeItem("token"); localStorage.removeItem("user"); setUser(null); }
  return <AuthContext.Provider value={{ user, checking, saveSession, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
