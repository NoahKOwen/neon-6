import React from "react";
import { useAuth } from "@/contexts/AuthContext";

interface PermissionGuardProps {
  children: JSX.Element;
  requiredPermission?: string;
  requiredPermissions?: string[];
  requireAll?: boolean; // If true, user needs ALL permissions; if false, user needs ANY permission
  fallback?: JSX.Element;
  fallbackRoute?: string;
}

export const PermissionGuard = ({
  children,
  requiredPermission,
  requiredPermissions,
  requireAll = false,
  fallback,
  fallbackRoute,
}: PermissionGuardProps) => {
  const { userInfo } = useAuth();

  if (!userInfo) {
    if (fallbackRoute) {
      window.location.href = fallbackRoute;
      return null;
    }
    return fallback || <div className="p-4 text-center text-red-600">Access denied: Please log in</div>;
  }

  const userPermissions = userInfo.permissions || [];

  // Check single permission
  if (requiredPermission) {
    const hasPermission = userPermissions.includes(requiredPermission);
    if (!hasPermission) {
      if (fallbackRoute) {
        window.location.href = fallbackRoute;
        return null;
      }
      return fallback || <div className="p-4 text-center text-red-600">Access denied: Insufficient permissions</div>;
    }
  }

  // Check multiple permissions
  if (requiredPermissions && requiredPermissions.length > 0) {
    let hasAccess = false;
    
    if (requireAll) {
      // User must have ALL permissions
      hasAccess = requiredPermissions.every(permission => userPermissions.includes(permission));
    } else {
      // User must have ANY of the permissions
      hasAccess = requiredPermissions.some(permission => userPermissions.includes(permission));
    }

    if (!hasAccess) {
      if (fallbackRoute) {
        window.location.href = fallbackRoute;
        return null;
      }
      return fallback || <div className="p-4 text-center text-red-600">Access denied: Insufficient permissions</div>;
    }
  }

  return children;
};

export default PermissionGuard;