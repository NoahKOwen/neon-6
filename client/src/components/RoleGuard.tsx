import { Navigate } from "react-router-dom";
import {
  useUserInfo,
  hasRole,
  hasAnyRole,
  hasPermission,
} from "@/hooks/useAuth";

interface RoleGuardProps {
  children: JSX.Element;
  requiredRole?: string;
  requiredRoles?: string[];
  requiredPermission?: string;
  fallbackRoute?: string;
}

export const RoleGuard = ({
  children,
  requiredRole,
  requiredRoles,
  requiredPermission,
  fallbackRoute = "/dashboard",
}: RoleGuardProps) => {
  const { userInfo, isLoading, error } = useUserInfo();

  // Show loading while fetching user info
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // If there's an error or no user info, redirect to login
  if (error || !userInfo) {
    return <Navigate to="/login" replace />;
  }

  // Check role-based access
  if (requiredRole && !hasRole(userInfo.role, requiredRole)) {
    return <Navigate to={fallbackRoute} replace />;
  }

  // Check multiple roles access
  if (requiredRoles && !hasAnyRole(userInfo.role, requiredRoles)) {
    return <Navigate to={fallbackRoute} replace />;
  }

  // Check permission-based access
  if (
    requiredPermission &&
    !hasPermission(userInfo.permissions, requiredPermission)
  ) {
    return <Navigate to={fallbackRoute} replace />;
  }

  // User has required access
  return children;
};
