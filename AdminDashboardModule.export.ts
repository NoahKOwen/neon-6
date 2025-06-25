/**
 * AdminDashboardModule - Complete Export Package
 * 
 * This file exports everything needed to integrate the admin dashboard
 * into any Express.js + React application with RBAC.
 */

// Backend exports
export { getAdminStats } from './server/controllers/adminStats.controller';
export { default as adminStatsRoutes } from './server/routes/adminStats.routes';
export { AdminDashboardModule, type AdminDashboardModuleConfig } from './server/modules/AdminDashboardModule';

// Frontend exports  
export { default as AdminDashboard } from './client/src/pages/AdminDashboard';

// Type definitions
export interface AdminStats {
  totalUsers: number;
  totalAdmins: number;
  verifiedUsers: number;
  activeUsers: number;
  totalStaked: number;
  recentUsers: number;
  tierStats: Array<{
    name: string;
    roiPercent: number;
    duration: number;
    minAmount: number;
    maxAmount: number;
  }>;
  roleDistribution: Array<{
    role: string;
    count: number;
  }>;
  recentSignups: Array<{
    id: number;
    email: string;
    role: string;
    createdAt: string;
    kycStatus: string;
  }>;
  summary: {
    totalUsers: number;
    activePercentage: number;
    verifiedPercentage: number;
    adminPercentage: number;
  };
}

// Installation helper
export const installAdminDashboard = {
  server: {
    routes: (app: any, middleware: any) => {
      const adminStatsRoutes = require('./server/routes/adminStats.routes').default;
      app.use('/api/admin', middleware.adminLimiter, adminStatsRoutes);
    },
    permissions: [
      'VIEW_ANALYTICS',
      'VIEW_ADMIN_STATS'
    ]
  },
  client: {
    route: '/admin',
    component: 'AdminDashboard',
    permission: 'VIEW_ANALYTICS'
  }
};

// Module metadata
export const moduleInfo = {
  name: 'AdminDashboardModule',
  version: '1.0.0',
  description: 'Complete admin dashboard with analytics and charts',
  author: 'XNRT Platform',
  license: 'MIT',
  tags: ['admin', 'dashboard', 'analytics', 'charts', 'rbac'],
  compatibility: {
    express: '^4.18.0',
    react: '^18.2.0',
    drizzle: '^0.29.0'
  }
};