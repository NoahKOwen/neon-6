import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import { usePermissions } from "../hooks/usePermissions";
import { apiRequest } from "../lib/queryClient";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Switch } from "../components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { useToast } from "../hooks/use-toast";
import { Users, Search, Shield, UserCheck, UserX } from "lucide-react";
import { PermissionGuard } from "../components/PermissionGuard";

interface User {
  id: number;
  email: string;
  role: string;
  isActive: boolean;
  kycStatus: string;
  createdAt: string;
  permissions?: string[];
}

const roleColors = {
  admin: "bg-red-100 text-red-800",
  moderator: "bg-purple-100 text-purple-800",
  vip: "bg-blue-100 text-blue-800",
  user: "bg-gray-100 text-gray-800",
};

const kycColors = {
  approved: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  rejected: "bg-red-100 text-red-800",
  not_submitted: "bg-gray-100 text-gray-800",
};

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { hasPermission } = usePermissions();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // Check permissions
  if (!hasPermission("MANAGE_USER_ROLES")) {
    return (
      <div className="p-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-red-600 text-center">Access Denied - Insufficient Permissions</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fetch all users
  const { data: users = [], isLoading } = useQuery({
    queryKey: ["/api/rbac/users"],
  });

  // Update user role mutation
  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: number; role: string }) =>
      apiRequest(`/api/rbac/users/${userId}/role`, {
        method: "PUT",
        body: JSON.stringify({ role }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rbac/users"] });
      toast({
        title: "Success",
        description: "User role updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update user role",
        variant: "destructive",
      });
    },
  });

  // Toggle user status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: number; isActive: boolean }) =>
      apiRequest(`/api/rbac/users/${userId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rbac/users"] });
      toast({
        title: "Success",
        description: "User status updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update user status",
        variant: "destructive",
      });
    },
  });

  const handleRoleChange = (userId: number, newRole: string, userEmail: string) => {
    // Prevent self-role modification
    if (userId === currentUser?.userId) {
      toast({
        title: "Error",
        description: "You cannot change your own role",
        variant: "destructive",
      });
      return;
    }

    if (window.confirm(`Change role for ${userEmail} to ${newRole}?`)) {
      updateRoleMutation.mutate({ userId, role: newRole });
    }
  };

  const handleStatusToggle = (userId: number, currentStatus: boolean, userEmail: string) => {
    // Prevent self-status modification
    if (userId === currentUser?.userId) {
      toast({
        title: "Error",
        description: "You cannot change your own status",
        variant: "destructive",
      });
      return;
    }

    const action = currentStatus ? "deactivate" : "activate";
    if (window.confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} account for ${userEmail}?`)) {
      toggleStatusMutation.mutate({ userId, isActive: !currentStatus });
    }
  };

  // Filter users based on search and role filter
  const filteredUsers = users.filter((user: User) => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  if (isLoading) {
    return (
      <div className="p-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center">Loading users...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <PermissionGuard requiredPermission="MANAGE_USER_ROLES">
      <div className="p-4 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6" />
            User Management
          </h1>
          <div className="text-sm text-muted-foreground">
            Total Users: {users.length} | Role: {currentUser?.role}
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search & Filter
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="search">Search by Email</Label>
                <Input
                  id="search"
                  placeholder="Enter email to search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="role-filter">Filter by Role</Label>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="moderator">Moderator</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users List */}
        <Card>
          <CardHeader>
            <CardTitle>
              Users ({filteredUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredUsers.map((user: User) => (
                <div
                  key={user.id}
                  className="border rounded-lg p-4 flex items-center justify-between space-x-4"
                >
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center space-x-3">
                      <div className="font-medium text-lg">{user.email}</div>
                      {user.id === currentUser?.userId && (
                        <Badge variant="secondary">You</Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <span>ID: {user.id}</span>
                      <span>•</span>
                      <span>Created: {new Date(user.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    {/* Role Badge & Selector */}
                    <div className="space-y-1">
                      <Label className="text-xs">Role</Label>
                      <Select
                        value={user.role}
                        onValueChange={(newRole) => handleRoleChange(user.id, newRole, user.email)}
                        disabled={user.id === currentUser?.userId || updateRoleMutation.isPending}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user">User</SelectItem>
                          <SelectItem value="vip">VIP</SelectItem>
                          <SelectItem value="moderator">Moderator</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* KYC Status */}
                    <div className="space-y-1">
                      <Label className="text-xs">KYC Status</Label>
                      <Badge className={kycColors[user.kycStatus as keyof typeof kycColors] || kycColors.not_submitted}>
                        {user.kycStatus || "Not Submitted"}
                      </Badge>
                    </div>

                    {/* Active Status Toggle */}
                    <div className="space-y-1">
                      <Label className="text-xs">Active</Label>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={user.isActive}
                          onCheckedChange={() => handleStatusToggle(user.id, user.isActive, user.email)}
                          disabled={user.id === currentUser?.userId || toggleStatusMutation.isPending}
                        />
                        {user.isActive ? (
                          <UserCheck className="h-4 w-4 text-green-600" />
                        ) : (
                          <UserX className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {filteredUsers.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No users found matching your criteria.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Security Notice */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3 text-sm text-muted-foreground">
              <Shield className="h-5 w-5 mt-0.5" />
              <div>
                <p className="font-medium">Security Notice:</p>
                <ul className="mt-1 space-y-1 text-xs">
                  <li>• You cannot modify your own role or status</li>
                  <li>• Role changes require confirmation</li>
                  <li>• All actions are logged for security auditing</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PermissionGuard>
  );
}