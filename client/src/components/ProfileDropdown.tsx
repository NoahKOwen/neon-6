import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { User, Settings, LogOut, Shield } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useSoundContext } from "../hooks/useSoundContext";

export const ProfileDropdown = () => {
  const { userInfo, isLoading, logout } = useAuth();
  const { playSound } = useSoundContext();

  const handleLogout = () => {
    playSound('logout');
    logout();
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-500 text-white";
      case "moderator":
        return "bg-orange-500 text-white";
      case "vip":
        return "bg-purple-500 text-white";
      default:
        return "bg-blue-500 text-white";
    }
  };

  if (isLoading || !userInfo) {
    return (
      <Button variant="ghost" size="sm">
        <User className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center gap-2">
          <User className="h-4 w-4" />
          <span className="hidden sm:inline">
            {userInfo.email.split("@")[0]}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{userInfo.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={`text-xs ${getRoleBadgeColor(userInfo.role)}`}>
                {userInfo.role.toUpperCase()}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {userInfo.kycStatus}
              </Badge>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => (window.location.href = "/dashboard")}>
          <User className="mr-2 h-4 w-4" />
          Dashboard
        </DropdownMenuItem>

        {(userInfo.role === "admin" || userInfo.role === "moderator") && (
          <DropdownMenuItem onClick={() => (window.location.href = "/admin")}>
            <Shield className="mr-2 h-4 w-4" />
            Admin Panel
          </DropdownMenuItem>
        )}

        <DropdownMenuItem disabled>
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleLogout} className="text-red-600">
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
