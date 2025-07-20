 

import { useState, useLayoutEffect } from "react";

const useAuth = () => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const isAuth = () => {
    return localStorage.getItem("token") !== null;
  };

  const getToken = () => {
    return localStorage.getItem("token");
  };

  const setToken = (token: string) => {
    localStorage.setItem("token", token);
  };

  const removeToken = () => {
    localStorage.removeItem("token");
  };

interface User {
    // Define user properties as needed, for example:
    id: string;
    name: string;
    email: string;
    // Add more fields as required
}

const storeUser = (user: User) => {
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
};

  const removeUser = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  useLayoutEffect(() => {
    const storedUser = localStorage.getItem("user");
    setUser(storedUser ? JSON.parse(storedUser) : null);
  }, []);

  return {
    isAuth,
    getToken,
    setToken,
    storeUser,
    removeUser,
    removeToken,
    user,
    setUser,
  };
};

export default useAuth;