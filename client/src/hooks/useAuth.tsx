import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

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

export const useTokenExpiry = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkToken = () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        // Decode JWT manually (simple base64 decode for payload)
        const payload = JSON.parse(atob(token.split(".")[1])) as JwtPayload;

        // Check if token is expired
        if (payload.exp < Date.now() / 1000) {
          localStorage.clear();
          navigate("/login", { replace: true });
          console.log("Session expired, please log in again");
        }
      } catch (error) {
        console.error("Invalid token:", error);
        localStorage.clear();
        navigate("/login", { replace: true });
      }
    };

    // Check on mount
    checkToken();

    // Check every minute
    const interval = setInterval(checkToken, 60000);
    return () => clearInterval(interval);
  }, [navigate]);
};

export const useUserInfo = () => {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          setError("No token found");
          return;
        }

        const response = await fetch("/api/rbac/me", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch user info");
        }

        const data = await response.json();
        setUserInfo(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        setUserInfo(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserInfo();
  }, []);

  return {
    userInfo,
    isLoading,
    error,
    refetch: () => window.location.reload(),
  };
};

export const hasPermission = (
  userPermissions: string[],
  requiredPermission: string,
): boolean => {
  return userPermissions.includes(requiredPermission);
};

export const hasRole = (userRole: string, requiredRole: string): boolean => {
  return userRole === requiredRole;
};

export const hasAnyRole = (
  userRole: string,
  requiredRoles: string[],
): boolean => {
  return requiredRoles.includes(userRole);
};
