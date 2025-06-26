
import React from 'react';
import { Shield, TrendingUp } from 'lucide-react';
import PlanManager from '../components/PlanManager';
import PermissionGuard from '../components/PermissionGuard';

const AdminStakingPlans: React.FC = () => {
  return (
    <PermissionGuard permission="MANAGE_STAKING_TIERS">
      <div className="page-container py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="page-header">
            <h1 className="page-title">
              <Shield className="inline-block w-10 h-10 mr-3" />
              Staking Plan Management
            </h1>
            <p className="page-subtitle">
              Create and manage staking plans for the platform. Control tiers, rates, and limits.
            </p>
          </div>

          <PlanManager />
        </div>
      </div>
    </PermissionGuard>
  );
};

export default AdminStakingPlans;
