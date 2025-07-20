import { createContext, useEffect, useState, ReactNode, useCallback } from "react";
import http from "../utils/http";
import { useNavigate } from "react-router-dom";

// Unified User type
export interface User {
  id: string;
  name: string;
  email: string;
  // Add more fields as needed
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  createUser: (email: string, password: string) => Promise<any>;
  logOut: () => void;
  signIn: (email: string, password: string) => Promise<any>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

const USER_KEY = "user";
const TOKEN_KEY = "access-token";

const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Keep user and token in sync with localStorage
  const syncUserFromStorage = useCallback(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    setUser(storedUser ? JSON.parse(storedUser) : null);
  }, []);

  // Fetch user profile from backend
  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setUser(null);
      localStorage.removeItem(USER_KEY);
      return;
    }
    setLoading(true);
    try {
      const res = await http.get("/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      localStorage.setItem(USER_KEY, JSON.stringify(res.data));
    } catch {
      setUser(null);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  // Register a new user
  const createUser = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await http.post("/register", { email, password });
      setLoading(false);
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Registration failed");
      setLoading(false);
      throw err;
    }
  };

  // Sign in and persist user/token
  const signIn = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await http.post("/login", { email, password });
      if (res.data.token && res.data.user) {
        localStorage.setItem(TOKEN_KEY, res.data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
        setUser(res.data.user);
        navigate("/", { replace: true });
      } else {
        setError("Invalid login response");
      }
      setLoading(false);
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Login failed");
      setLoading(false);
      throw err;
    }
  };

  // Log out and clear storage
  const logOut = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    navigate("/signin", { replace: true });
  };

  // On mount, check for token and fetch user info if needed
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      refreshUser();
    } else {
      setLoading(false);
      setUser(null);
    }
    // Listen for storage changes (multi-tab logout/login)
    window.addEventListener("storage", syncUserFromStorage);
    return () => window.removeEventListener("storage", syncUserFromStorage);
  }, [refreshUser, syncUserFromStorage]);

  const value: AuthContextType = {
    user,
    loading,
    error,
    createUser,
    logOut,
    signIn,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
