import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { usePermissions } from "../hooks/usePermissions";
import API from "../api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Users, Shield, Edit, Search } from "lucide-react";
import AdminNavigation from "../components/AdminNavigation";
import PermissionGuard from "../components/PermissionGuard";

interface User {
  id: number;
  email: string;
  role: string;
  permissions: string[];
  isActive: boolean;
  kycStatus: string;
  createdAt: string;
}

interface RoleUpdate {
  userId: number;
  newRole: string;
}

const RoleManagement = () => {
  const { userInfo } = useAuth();
  const { canManageUsers, hasPermission } = usePermissions();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("all");
  const [updating, setUpdating] = useState<number | null>(null);

  const roles = [
    { value: "user", label: "User", color: "bg-gray-100 text-gray-800" },
    { value: "vip", label: "VIP", color: "bg-purple-100 text-purple-800" },
    { value: "moderator", label: "Moderator", color: "bg-blue-100 text-blue-800" },
    { value: "admin", label: "Admin", color: "bg-red-100 text-red-800" },
  ];

  useEffect(() => {
    if (canManageUsers) {
      fetchUsers();
    }
  }, [canManageUsers]);

  const fetchUsers = async () => {
    try {
      const response = await API.get("/rbac/users");
      setUsers(response.data);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast({
        title: "Error",
        description: "Failed to load users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId: number, newRole: string) => {
    if (userId === userInfo?.userId && newRole !== userInfo.role) {
      toast({
        title: "Warning",
        description: "You cannot change your own role",
        variant: "destructive",
      });
      return;
    }

    setUpdating(userId);
    try {
      await API.patch(`/rbac/users/${userId}/role`, { role: newRole });
      toast({
        title: "Success",
        description: "User role updated successfully",
      });
      await fetchUsers();
    } catch (error: any) {
      console.error("Failed to update user role:", error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to update user role",
        variant: "destructive",
      });
    } finally {
      setUpdating(null);
    }
  };

  const toggleUserStatus = async (userId: number, currentStatus: boolean) => {
    if (userId === userInfo?.userId) {
      toast({
        title: "Warning",
        description: "You cannot deactivate your own account",
        variant: "destructive",
      });
      return;
    }

    try {
      await API.patch(`/rbac/users/${userId}/status`, { isActive: !currentStatus });
      toast({
        title: "Success",
        description: `User ${!currentStatus ? "activated" : "deactivated"} successfully`,
      });
      await fetchUsers();
    } catch (error: any) {
      console.error("Failed to update user status:", error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to update user status",
        variant: "destructive",
      });
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === "all" || user.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const getRoleColor = (role: string) => {
    const roleInfo = roles.find(r => r.value === role);
    return roleInfo?.color || "bg-gray-100 text-gray-800";
  };

  if (!canManageUsers) {
    return (
      <PermissionGuard requiredPermission="MANAGE_USER_ROLES">
        <div />
      </PermissionGuard>
    );
  }

  if (loading) {
    return (
      <>
        <AdminNavigation />
        <div className="p-6 flex items-center justify-center">
          <div className="text-lg">Loading users...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminNavigation />
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="h-8 w-8" />
            Role Management
          </h1>
          <p className="text-gray-600 mt-2">Manage user roles and permissions</p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filter Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="search">Search by Email</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    type="text"
                    placeholder="Enter email address..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="role-filter">Filter by Role</Label>
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    {roles.map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>Users ({filteredUsers.length})</CardTitle>
            <CardDescription>
              Manage user roles and account status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredUsers.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No users found</p>
              ) : (
                filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-semibold">{user.email}</h4>
                          <Badge className={getRoleColor(user.role)}>
                            {user.role.toUpperCase()}
                          </Badge>
                          {!user.isActive && (
                            <Badge variant="destructive">Inactive</Badge>
                          )}
                          {user.kycStatus === "approved" && (
                            <Badge variant="default" className="bg-green-100 text-green-800">
                              KYC Verified
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          Permissions: {user.permissions.length} granted
                        </p>
                        <p className="text-xs text-gray-500">
                          Joined: {new Date(user.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {/* Role Update */}
                        <Select
                          value={user.role}
                          onValueChange={(newRole) => updateUserRole(user.id, newRole)}
                          disabled={updating === user.id || user.id === userInfo?.userId}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {roles.map((role) => (
                              <SelectItem key={role.value} value={role.value}>
                                {role.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        {/* Status Toggle */}
                        <Button
                          variant={user.isActive ? "destructive" : "default"}
                          size="sm"
                          onClick={() => toggleUserStatus(user.id, user.isActive)}
                          disabled={user.id === userInfo?.userId}
                        >
                          {user.isActive ? "Deactivate" : "Activate"}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Role Information */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Role Descriptions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {roles.map((role) => (
                <div key={role.value} className="border rounded-lg p-4">
                  <Badge className={role.color + " mb-2"}>{role.label}</Badge>
                  <div className="text-sm text-gray-600">
                    {role.value === "user" && "Basic platform access and standard features"}
                    {role.value === "vip" && "Enhanced features and mining boosts"}
                    {role.value === "moderator" && "Content moderation and KYC approval"}
                    {role.value === "admin" && "Full platform management and control"}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default RoleManagement;