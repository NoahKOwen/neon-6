import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { usePermissions } from "@/hooks/usePermissions";
import { useToast } from "@/hooks/use-toast";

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

  // Check role-based access
  if (requiredRole && !hasRole(requiredRole)) {
    toast({
      title: "Access Denied",
      description: "You don't have the required role to access this page.",
      variant: "destructive",
    });
    return <Navigate to={fallbackRoute} replace />;
  }

  // Check multiple roles access
  if (requiredRoles && !hasAnyRole(requiredRoles)) {
    toast({
      title: "Access Denied",
      description: "You don't have the required role to access this page.",
      variant: "destructive",
    });
    return <Navigate to={fallbackRoute} replace />;
  }

  // Check permission-based access
  if (requiredPermission && !hasPermission(requiredPermission)) {
    toast({
      title: "Access Denied",
      description: "You don't have the required permission to access this page.",
      variant: "destructive",
    });
    return <Navigate to={fallbackRoute} replace />;
  }

  // User has required access
  return children;
};
