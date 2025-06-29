import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "./contexts/AuthContext";
import { SoundProvider } from "./hooks/useSoundContext";
import { RoleGuard } from "./components/RoleGuard";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Stake from "./pages/Stake";
import Wallet from "./pages/Wallet";
import Deposit from "./pages/Deposit";
import AdminDashboard from "./pages/AdminDashboard";
import AdminPanel from "./pages/AdminPanel";
import RoleManagement from "./pages/RoleManagement";
import Analytics from "./pages/Analytics";
import AdminTiers from "./pages/AdminTiers";
import AdminUsers from "./pages/AdminUsers";
import NotFound from "./pages/not-found";
import Referrals from "./pages/Referrals";
import AdminReferrals from "./pages/AdminReferrals";
import AdminDeposits from "./pages/AdminDeposits";
import AdminMining from "./pages/AdminMining";
import AdminWithdrawals from "./pages/AdminWithdrawals";
import EnhancedStaking from "./pages/EnhancedStaking";
import AdminStakingPlans from "./pages/AdminStakingPlans";
import Rewards from "./pages/Rewards";
import StakingApp from "./pages/StakingApp";
import Mining from "./pages/Mining";
import StakingDashboard from "./pages/StakingDashboard";
import ConfettiDemo from "./pages/ConfettiDemo";
import SocialShareDemo from "./pages/SocialShareDemo";
import TaskList from "./pages/TaskList";
import AdminTaskPanel from "./pages/AdminTaskPanel";
import StreaksBoard from "./pages/StreaksBoard";
import LoyaltyBoard from "./pages/LoyaltyBoard";
import OnboardingDemo from "./pages/OnboardingDemo";
import Loan from "./pages/Loan";
import MicroInteractionsDemo from "./pages/MicroInteractionsDemo";
import SoundEffectsDemo from "./pages/SoundEffectsDemo";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background text-foreground">
        <BrowserRouter>
          <SoundProvider>
            <AuthProvider>
              <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Login />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Authenticated User Routes */}
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/mining" element={<Mining />} />
              <Route path="/tasks" element={<TaskList />} />
              <Route path="/stake" element={<Stake />} />
              <Route path="/staking-dashboard" element={<StakingDashboard />} />
              <Route path="/enhanced-stake" element={<EnhancedStaking />} />
              <Route path="/staking-app" element={<StakingApp />} />
              <Route path="/wallet" element={<Wallet />} />
              <Route path="/deposit" element={<Deposit />} />
              <Route path="/rewards" element={<Rewards />} />
              <Route path="/referrals" element={<Referrals />} />
              <Route path="/streaks" element={<StreaksBoard />} />
              <Route path="/loyalty" element={<LoyaltyBoard />} />
              <Route path="/loan" element={<Loan />} />
              <Route path="/confetti-demo" element={<ConfettiDemo />} />
              <Route path="/social-share-demo" element={<SocialShareDemo />} />
              <Route path="/onboarding-demo" element={<OnboardingDemo />} />
              <Route path="/micro-interactions-demo" element={<MicroInteractionsDemo />} />
              <Route path="/sound-effects-demo" element={<SoundEffectsDemo />} />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <RoleGuard requiredRoles={["admin", "moderator"]}>
                    <AdminDashboard />
                  </RoleGuard>
                }
              />
              <Route path="/admin/panel" element={
                <RoleGuard requiredPermission="MANAGE_STAKING_TIERS">
                  <AdminPanel />
                </RoleGuard>
              } />
              <Route path="/admin/roles" element={
                <RoleGuard requiredPermission="MANAGE_USER_ROLES">
                  <RoleManagement />
                </RoleGuard>
              } />
              <Route path="/admin/analytics" element={
                <RoleGuard requiredPermission="VIEW_ANALYTICS">
                  <Analytics />
                </RoleGuard>
              } />
              <Route path="/admin/tiers" element={
                <RoleGuard requiredPermission="MANAGE_STAKING_TIERS">
                  <AdminTiers />
                </RoleGuard>
              } />
              <Route path="/admin/users" element={
                <RoleGuard requiredPermission="MANAGE_USER_ROLES">
                  <AdminUsers />
                </RoleGuard>
              } />
              <Route path="/admin/deposits" element={
                <RoleGuard requiredPermission="MANAGE_DEPOSITS">
                  <AdminDeposits />
                </RoleGuard>
              } />
              <Route path="/admin/referrals" element={
                <RoleGuard requiredPermission="MANAGE_REFERRALS">
                  <AdminReferrals />
                </RoleGuard>
              } />
              <Route path="/admin/mining" element={
                <RoleGuard requiredPermission="MANAGE_MINING">
                  <AdminMining />
                </RoleGuard>
              } />
              <Route path="/admin/withdrawals" element={
                <RoleGuard requiredPermission="MANAGE_WITHDRAWALS">
                  <AdminWithdrawals />
                </RoleGuard>
              } />
              <Route path="/admin/tasks" element={
                <RoleGuard requiredRoles={["admin", "moderator"]}>
                  <AdminTaskPanel />
                </RoleGuard>
              } />
              <Route path="/referrals" element={<Referrals />} />

              {/* 404 Page */}
              <Route path="*" element={<NotFound />} />
              <Route path="/enhanced-staking" element={<EnhancedStaking />} />
              <Route path="/admin/staking-plans" element={<AdminStakingPlans />} />
              </Routes>
            </AuthProvider>
          </SoundProvider>
        </BrowserRouter>
        <Toaster />
      </div>
    </QueryClientProvider>
  );
}

export default App;