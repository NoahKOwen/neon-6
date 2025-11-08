/**
 * AdminDashboardModule - Complete Reusable Admin Analytics Module
 * 
 * Provides comprehensive admin dashboard functionality with:
 * - Real-time platform statistics
 * - Interactive charts and visualizations
 * - User growth metrics
 * - Role-based access control
 * - Secure API endpoints
 * 
 * Integration:
 * 1. Import routes in server/routes.ts
 * 2. Add AdminDashboard component to frontend routing
 * 3. Ensure RBAC permissions are configured
 * 4. Add navigation links for admin users
 */

import adminStatsRoutes from "../routes/adminStats.routes";
import { getAdminStats } from "../controllers/adminStats.controller";

export interface ModuleRoute {
  path: string;
  method: string;
  middleware: string[];
  handler: string;
  description: string;
}

export interface ModulePermission {
  key: string;
  description: string;
  roles: string[];
}

export interface AdminDashboardModuleConfig {
  name: string;
  version: string;
  description: string;
  routes: ModuleRoute[];
  permissions: ModulePermission[];
  dependencies: string[];
  frontend: {
    component: string;
    route: string;
    requiredPermission: string;
  };
  backend: {
    router: any;
    controller: any;
  };
  installation: {
    server: string[];
    client: string[];
  };
}

export const AdminDashboardModule: AdminDashboardModuleConfig = {
  name: "AdminDashboard",
  version: "1.0.0",
  description: "Complete admin dashboard with analytics, charts, and real-time metrics",
  
  routes: [
    {
      path: "/api/admin/stats",
      method: "GET",
      middleware: ["adminLimiter", "authenticateToken", "requirePermission('VIEW_ANALYTICS')"],
      handler: "getAdminStats",
      description: "Fetch comprehensive admin dashboard statistics"
    }
  ],
  
  permissions: [
    {
      key: "VIEW_ANALYTICS",
      description: "Can view admin dashboard statistics and analytics",
      roles: ["admin", "moderator"]
    },
    {
      key: "VIEW_ADMIN_STATS", 
      description: "Can access detailed admin statistics",
      roles: ["admin"]
    }
  ],
  
  dependencies: [
    "recharts",
    "lucide-react", 
    "@tanstack/react-query",
    "drizzle-orm",
    "express",
    "jsonwebtoken"
  ],
  
  frontend: {
    component: "client/src/pages/AdminDashboard.tsx",
    route: "/admin",
    requiredPermission: "VIEW_ANALYTICS"
  },
  
  backend: {
    router: adminStatsRoutes,
    controller: getAdminStats
  },
  
  installation: {
    server: [
      "1. Import adminStatsRoutes in server/routes.ts",
      "2. Add: app.use('/api/admin', adminLimiter, adminStatsRoutes)",
      "3. Ensure RBAC middleware is configured",
      "4. Add VIEW_ANALYTICS permission to user roles"
    ],
    client: [
      "1. Import AdminDashboard component in App.tsx", 
      "2. Add route: <Route path='/admin' element={<AdminDashboard />} />",
      "3. Wrap route with RoleGuard component",
      "4. Add navigation link for admin users only"
    ]
  }
};

export default AdminDashboardModule;