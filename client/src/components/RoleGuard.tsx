import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { usePermissions } from "@/hooks/usePermissions";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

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
  const { userInfo, isLoading } = useAuth();
  const { hasRole, hasAnyRole, hasPermission } = usePermissions();
  const { toast } = useToast();

  // Check if user has access
  const hasRequiredRole = !requiredRole || hasRole(requiredRole);
  const hasRequiredRoles = !requiredRoles || hasAnyRole(requiredRoles);
  const hasRequiredPermission = !requiredPermission || hasPermission(requiredPermission);
  
  const hasAccess = hasRequiredRole && hasRequiredRoles && hasRequiredPermission;
  const isLoggedIn = !!userInfo;

  // Show toast after render to avoid React warnings
  useEffect(() => {
    if (!isLoading && isLoggedIn && !hasAccess) {
      const timer = setTimeout(() => {
        if (!hasRequiredRole || !hasRequiredRoles) {
          toast({
            title: "Access Denied",
            description: "You don't have the required role to access this page.",
            variant: "destructive",
          });
        } else if (!hasRequiredPermission) {
          toast({
            title: "Access Denied", 
            description: "You don't have the required permission to access this page.",
            variant: "destructive",
          });
        }
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [isLoading, isLoggedIn, hasAccess, hasRequiredRole, hasRequiredRoles, hasRequiredPermission, toast]);

  // Show loading while fetching user info
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // If no user info, redirect to login
  if (!userInfo) {
    return <Navigate to="/login" replace />;
  }

  // Check access and redirect if denied
  if (!hasAccess) {
    return <Navigate to={fallbackRoute} replace />;
  }

  // User has required access
  return children;
};
