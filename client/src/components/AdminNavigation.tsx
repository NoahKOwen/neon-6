import React from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Settings, 
  Users, 
  TrendingUp,
  Shield
} from "lucide-react";

const AdminNavigation = () => {
  const location = useLocation();

  const navItems = [
    {
      href: "/admin",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      href: "/admin/panel",
      label: "Admin Panel",
      icon: Settings,
    },
    {
      href: "/admin/tiers",
      label: "Tier Management",
      icon: TrendingUp,
    },
    {
      href: "/admin/roles",
      label: "Role Management", 
      icon: Shield,
    },
    {
      href: "/admin/users",
      label: "User Management",
      icon: Users,
    },
    {
      href: "/admin/analytics",
      label: "Analytics",
      icon: TrendingUp,
    },
    {
      href: "/admin/settings",
      label: "Settings",
      icon: Settings,
    },
    {
      href: "/admin/mining",
      label: "Mining Management",
      icon: TrendingUp, // Choose an appropriate icon
    },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 mb-6">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center space-x-8">
          <div className="flex items-center space-x-2 py-4">
            <Shield className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">Admin Portal</span>
          </div>

          <div className="flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;

              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-50 text-blue-700 border-b-2 border-blue-600"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavigation;