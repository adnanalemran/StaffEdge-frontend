
import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { isTokenExpired } from "../utils/auth";

interface User {
  id: number;
  email: string;
  name: string | null;
  photoURL: string | null;
  gender: string | null;
  bio: string | null;
  role: number;
  token: string;
}

// Define a type for the AuthContext value
interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// Create the context with a default value of undefined
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Define the type for AuthProvider props
interface AuthProviderProps {
  children: ReactNode;
}

// Local storage key for user data
const USER_STORAGE_KEY = "timesheet_user";

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Computed property for authentication status
  const isAuthenticated = Boolean(user && user.token && !isTokenExpired(user.token));

  // Load user data from localStorage on component mount
  useEffect(() => {
    const loadUserFromStorage = () => {
      try {
        const storedUser = localStorage.getItem(USER_STORAGE_KEY);
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          
          // Check if token is still valid
          if (userData.token && !isTokenExpired(userData.token)) {
            setUser(userData);
          } else {
            // Token expired, clear storage
            localStorage.removeItem(USER_STORAGE_KEY);
            console.log("Token expired, user logged out automatically");
          }
        }
      } catch (error) {
        console.error("Error loading user from localStorage:", error);
        // Clear corrupted data
        localStorage.removeItem(USER_STORAGE_KEY);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserFromStorage();
  }, []);

  // Set up token expiration check
  useEffect(() => {
    if (!user?.token) return;

    const checkTokenExpiration = () => {
      if (user.token && isTokenExpired(user.token)) {
        logout();
        console.log("Session expired, user logged out automatically");
      }
    };

    // Check token expiration every minute
    const interval = setInterval(checkTokenExpiration, 60 * 1000);

    return () => clearInterval(interval);
  }, [user?.token]);

  const login = (userData: User) => {
    // Validate token before setting user
    if (!userData.token || isTokenExpired(userData.token)) {
      console.error("Invalid or expired token provided");
      return;
    }

    setUser(userData);
    // Save user data to localStorage
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    } catch (error) {
      console.error("Error saving user to localStorage:", error);
    }
  };

  const logout = () => {
    setUser(null);
    // Remove user data from localStorage
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch (error) {
      console.error("Error removing user from localStorage:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
