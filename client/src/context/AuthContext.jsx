import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../api.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("token"));

  const logout = useCallback(() => { localStorage.removeItem("token"); setUser(null); }, []);

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    api.get("/auth/me").then((r) => setUser(r.data.user)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    window.addEventListener("auth:logout", logout);
    return () => window.removeEventListener("auth:logout", logout);
  }, [logout]);

  const authenticate = async (path, body) => {
    const { data } = await api.post(`/auth/${path}`, body);
    localStorage.setItem("token", data.token);
    setUser(data.user);
  };

  return (
    <Ctx.Provider value={{ user, loading, logout, login: (b) => authenticate("login", b), register: (b) => authenticate("register", b) }}>
      {children}
    </Ctx.Provider>
  );
}
