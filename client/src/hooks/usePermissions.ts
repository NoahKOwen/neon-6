import { useAuth } from "@/contexts/AuthContext";

export const usePermissions = () => {
  const { userInfo } = useAuth();

  const permissions = userInfo?.permissions || [];
  const role = userInfo?.role || "user";

  const hasPermission = (permission: string): boolean => {
    return permissions.includes(permission);
  };

  const hasAnyPermission = (permissionList: string[]): boolean => {
    return permissionList.some(permission => permissions.includes(permission));
  };

  const hasAllPermissions = (permissionList: string[]): boolean => {
    return permissionList.every(permission => permissions.includes(permission));
  };

  const hasRole = (requiredRole: string): boolean => {
    return role === requiredRole;
  };

  const hasAnyRole = (roleList: string[]): boolean => {
    return roleList.includes(role);
  };

  const isAdmin = (): boolean => {
    return role === "admin";
  };

  const isModerator = (): boolean => {
    return role === "moderator" || role === "admin";
  };

  const isVip = (): boolean => {
    return ["vip", "moderator", "admin"].includes(role);
  };

  const canAccessAdmin = (): boolean => {
    return hasPermission("ADMIN_ACCESS");
  };

  const canManageUsers = (): boolean => {
    return hasAnyPermission(["CREATE_USERS", "UPDATE_USERS", "DELETE_USERS", "MANAGE_USER_ROLES"]);
  };

  const canManageFinances = (): boolean => {
    return hasAnyPermission(["MANAGE_DEPOSITS", "MANAGE_WITHDRAWALS", "APPROVE_WITHDRAWALS"]);
  };

  const canManageStaking = (): boolean => {
    return hasAnyPermission(["MANAGE_STAKING_TIERS", "DELETE_STAKING_TIERS"]);
  };

  const canApproveKYC = (): boolean => {
    return hasPermission("APPROVE_KYC");
  };

  const canApproveTasks = (): boolean => {
    return hasPermission("APPROVE_TASKS");
  };

  const canApproveLoans = (): boolean => {
    return hasPermission("APPROVE_LOANS");
  };

  return {
    permissions,
    role,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    hasAnyRole,
    isAdmin,
    isModerator,
    isVip,
    canAccessAdmin,
    canManageUsers,
    canManageFinances,
    canManageStaking,
    canApproveKYC,
    canApproveTasks,
    canApproveLoans,
  };
};

export default usePermissions;