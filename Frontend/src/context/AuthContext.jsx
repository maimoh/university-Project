import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, tokenStorage } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadSession = async () => {
      if (!tokenStorage.getAccess() && !tokenStorage.getRefresh()) {
        if (active) setLoading(false);
        return;
      }
      try {
        const result = await api.users.profile();
        if (active) setUser(result.user);
      } catch {
        tokenStorage.clear();
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadSession();
    return () => { active = false; };
  }, []);

  const login = useCallback(async (credentials) => {
    const tokens = await api.auth.login(credentials);
    tokenStorage.save(tokens);
    try {
      const result = await api.users.profile();
      setUser(result.user);
      return result.user;
    } catch (error) {
      tokenStorage.clear();
      setUser(null);
      throw error;
    }
  }, []);

  const register = useCallback(async (payload) => {
    await api.auth.signup(payload);
    return login({ email: payload.email, password: payload.password });
  }, [login]);

  const updateProfile = useCallback(async (payload) => {
    const result = await api.users.updateProfile(payload);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    updateProfile,
    logout,
  }), [user, loading, login, register, updateProfile, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
