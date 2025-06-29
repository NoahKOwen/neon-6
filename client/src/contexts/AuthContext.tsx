import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, UserProfile } from "../services/userService";

interface JwtPayload {
  userId: number;
  email: string;
  exp: number;
}

interface UserInfo {
  userId: number;
  email: string;
  role: string;
  permissions: string[];
  isActive: boolean;
  kycStatus: string;
}

interface AuthContextType {
  userInfo: UserInfo | null;
  userProfile: UserProfile | null;
  token: string | null;
  logout: () => void;
  login: (email: string, password: string) => Promise<boolean>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const decodeToken = (token: string): JwtPayload | null => {
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join(""),
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  };

  const fetchUserInfo = async (authToken: string) => {
    try {
      const response = await fetch("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        logout();
        return;
      }

      const data = await response.json();
      setUserInfo(data);

      // Try to fetch profile
      try {
        const profile = await getCurrentUser(authToken);
        setUserProfile(profile);
      } catch (err) {
        console.warn("Profile fetch failed:", err);
      }
    } catch (error) {
      console.error("Error fetching user info:", error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      const storedToken = localStorage.getItem("token");
      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      const decoded = decodeToken(storedToken);
      if (!decoded || decoded.exp * 1000 < Date.now()) {
        logout();
        return;
      }

      setToken(storedToken);
      await fetchUserInfo(storedToken);
    };

    init();

    const interval = setInterval(() => {
      const token = localStorage.getItem("token");
      const decoded = token ? decodeToken(token) : null;
      if (!decoded || decoded.exp * 1000 < Date.now()) {
        logout();
      }
    }, 60_000); // check every 1 min

    return () => clearInterval(interval);
  }, []);

  const login = async (email: string, password: string): Promise<any> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Login failed');
      }

      const response = await res.json();
      const { token: newToken } = response;
      localStorage.setItem("token", newToken);
      setToken(newToken);
      await fetchUserInfo(newToken);
      return response;
    } catch (err) {
      console.error("Login failed:", err);
      throw err;
    }
  };

  const logout = () => {
    localStorage.clear();
    setUserInfo(null);
    setUserProfile(null);
    setToken(null);
    setIsLoading(false);
    navigate("/login");
  };

  return (
    <AuthContext.Provider
      value={{ userInfo, userProfile, token, logout, login, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
