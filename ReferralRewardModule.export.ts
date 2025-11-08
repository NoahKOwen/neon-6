
export const ReferralRewardModule = {
  name: "ReferralRewardModule",
  version: "1.0.0",
  description: "Comprehensive referral reward system with 3-level distribution",
  
  // Database Schema
  schema: {
    tables: [
      "referral_rewards",
      "referral_config"
    ],
    modifications: [
      "deposits.isFirstDeposit (boolean)",
      "referral_rewards.depositId (foreign key)",
      "referral_rewards.rewardInXnrt (integer)"
    ]
  },

  // API Endpoints
  routes: [
    {
      method: "GET",
      path: "/api/referral/rewards/me",
      description: "Get current user's referral rewards",
      auth: "user",
      permissions: []
    },
    {
      method: "GET", 
      path: "/api/referral/code/me",
      description: "Get user's referral code and stats",
      auth: "user",
      permissions: []
    },
    {
      method: "POST",
      path: "/api/referral/process/:depositId",
      description: "Process referral rewards for deposit",
      auth: "admin", 
      permissions: ["MANAGE_REFERRALS"]
    },
    {
      method: "GET",
      path: "/api/referral/admin/rewards", 
      description: "Get all referral rewards (admin)",
      auth: "admin",
      permissions: ["VIEW_REFERRALS"]
    },
    {
      method: "GET",
      path: "/api/referral/admin/config",
      description: "Get referral configuration",
      auth: "admin",
      permissions: ["MANAGE_REFERRALS"]
    },
    {
      method: "PUT",
      path: "/api/referral/admin/config",
      description: "Update referral configuration", 
      auth: "admin",
      permissions: ["MANAGE_REFERRALS"]
    }
  ],

  // RBAC Permissions
  permissions: [
    {
      name: "VIEW_REFERRALS",
      description: "View referral rewards and statistics"
    },
    {
      name: "MANAGE_REFERRALS", 
      description: "Manage referral configuration and process rewards"
    }
  ],

  // Frontend Components
  frontend: [
    "pages/Referrals.tsx - User referral dashboard",
    "pages/AdminReferrals.tsx - Admin referral management",
    "services/referralService.ts - API service layer"
  ],

  // Business Logic
  features: [
    "10% bonus distribution on first deposits only",
    "3-level referral chain (6%, 3%, 1%)",
    "Automatic XNRT conversion (configurable rate)",
    "Company wallet catch for missing uplines", 
    "Real-time reward processing",
    "Comprehensive admin configuration",
    "User dashboard with sharing tools",
    "Permission-based access control"
  ],

  // Installation Instructions
  installation: {
    backend: [
      "1. Schema changes will be applied automatically via Drizzle migrations",
      "2. Routes are registered in server/routes.ts",
      "3. RBAC permissions added to default roles",
      "4. Deposit controller enhanced with referral processing"
    ],
    frontend: [
      "1. Add /referrals and /admin/referrals routes to App.tsx",
      "2. Update AdminNavigation with referral management link",
      "3. referralService.ts provides all API interactions"
    ]
  },

  // Configuration
  config: {
    bonusPercent: 10,           // Total bonus percentage
    levelSplit: [6, 3, 1],     // Percentage split by level
    conversionRate: 100,       // 1 USDT = 100 XNRT
    companyWalletId: 999       // Fallback company wallet
  },

  // Integration Points
  integrations: [
    "Deposit approval triggers referral processing",
    "RBAC system with VIEW_REFERRALS and MANAGE_REFERRALS permissions", 
    "Email notifications for referral rewards",
    "Admin dashboard integration"
  ]
};
