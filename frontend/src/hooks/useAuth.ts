import { useState, useLayoutEffect } from "react";
import { User } from "../types/user";

const useAuth = () => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return null;
    try {
      return JSON.parse(storedUser);
    } catch (error) {
      console.error("Error parsing user data from localStorage:", error);
      localStorage.removeItem("user"); // Remove corrupted data
      return null;
    }
  });

  const removeToken = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenExpiration");
    localStorage.removeItem("rememberMe");
  };

  const removeUser = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  const isAuth = () => {
    const token = localStorage.getItem("token");
    const expiration = localStorage.getItem("tokenExpiration");

    if (!token || !expiration) return false;

    // Check if token has expired
    if (Date.now() > parseInt(expiration)) {
      // Token expired, clear auth data
      removeToken();
      removeUser();
      return false;
    }

    return true;
  };

  const getToken = () => {
    return localStorage.getItem("token");
  };

  const getRole = (): string | number | null => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return null;
    try {
      const user = JSON.parse(storedUser);
      return user && user.role !== undefined ? user.role : null;
    } catch (error) {
      console.error("Error parsing user data from localStorage:", error);
      return null;
    }
  };

  const getRememberMe = () => {
    return localStorage.getItem("rememberMe") === "true";
  };

  const setToken = (token: string, rememberMe: boolean = false) => {
    localStorage.setItem("token", token);

    // Set expiration time based on rememberMe
    const expirationTime = rememberMe
      ? Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 days for "Keep me logged in"
      : Date.now() + 24 * 60 * 60 * 1000; // 24 hours for regular login

    localStorage.setItem("tokenExpiration", expirationTime.toString());
    localStorage.setItem("rememberMe", rememberMe.toString());
  };

  const storeUser = (userData: User, rememberMe: boolean = false) => {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("rememberMe", rememberMe.toString());
    setUser(userData);
  };

  const logout = () => {
    removeToken();
    removeUser();
  };

  useLayoutEffect(() => {
    const token = localStorage.getItem("token");
    const expiration = localStorage.getItem("tokenExpiration");

    // Check if token exists and is valid
    if (!token || !expiration || Date.now() > parseInt(expiration)) {
      // Token expired or doesn't exist, clear auth data
      removeToken();
      removeUser();
      setUser(null);
      return;
    }

    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      setUser(null);
      return;
    }
    try {
      setUser(JSON.parse(storedUser));
    } catch (error) {
      console.error("Error parsing user data from localStorage:", error);
      localStorage.removeItem("user"); // Remove corrupted data
      setUser(null);
    }
  }, []);

  return {
    isAuth,
    getToken,
    setToken,
    storeUser,
    removeUser,
    removeToken,
    logout,
    user,
    setUser,
    getRole,
    getRememberMe,
  };
};

export default useAuth;
