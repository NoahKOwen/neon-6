import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "./contexts/AuthContext";
import { AdminProvider } from "./contexts/AdminContext";
import { NotificationProvider } from "./contexts/SimpleNotificationContext";
import { SoundProvider } from "./hooks/useSoundContext";
import { RoleGuard } from "./components/RoleGuard";
import { Layout } from "./components/Layout";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
// import Stake from "./pages/Stake"; // Removed
import Staking from "./pages/Staking"; // New staking module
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
// import EnhancedStaking from "./pages/EnhancedStaking"; // Removed
// import AdminStakingPlans from "./pages/AdminStakingPlans"; // Removed
import Rewards from "./pages/Rewards";
// import StakingApp from "./pages/StakingApp"; // Removed
import Mining from "./pages/Mining";
// import StakingDashboard from "./pages/StakingDashboard"; // Removed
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
import ROICalculatorPage from "./pages/ROICalculatorPage";
import RoleGuardDemo from "./pages/RoleGuardDemo";
// import StakingPlans from "./pages/StakingPlans"; // Removed
// import StartStaking from "./pages/StartStaking"; // Removed

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background text-foreground">
        <BrowserRouter>
          <SoundProvider>
            <AuthProvider>
              <AdminProvider>
              <NotificationProvider>
                <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Login />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Authenticated User Routes */}
              <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
              <Route path="/mining" element={<Layout><Mining /></Layout>} />
              <Route path="/tasks" element={<Layout><TaskList /></Layout>} />
              {/* <Route path="/stake" element={<Layout><Stake /></Layout>} /> */}
              <Route path="/staking" element={<Layout><Staking /></Layout>} />
              {/* <Route path="/staking-dashboard" element={<Layout><StakingDashboard /></Layout>} /> */}
              {/* <Route path="/enhanced-stake" element={<Layout><EnhancedStaking /></Layout>} /> */}
              {/* <Route path="/staking-app" element={<Layout><StakingApp /></Layout>} /> */}
              <Route path="/wallet" element={<Layout><Wallet /></Layout>} />
              <Route path="/deposit" element={<Layout><Deposit /></Layout>} />
              <Route path="/rewards" element={<Layout><Rewards /></Layout>} />
              <Route path="/referrals" element={<Layout><Referrals /></Layout>} />
              <Route path="/streaks" element={<Layout><StreaksBoard /></Layout>} />
              <Route path="/loyalty" element={<Layout><LoyaltyBoard /></Layout>} />
              <Route path="/loan" element={<Layout><Loan /></Layout>} />
              <Route path="/confetti-demo" element={<Layout><ConfettiDemo /></Layout>} />
              <Route path="/social-share-demo" element={<Layout><SocialShareDemo /></Layout>} />
              <Route path="/onboarding-demo" element={<Layout><OnboardingDemo /></Layout>} />
              <Route path="/micro-interactions-demo" element={<Layout><MicroInteractionsDemo /></Layout>} />
              <Route path="/sound-effects-demo" element={<Layout><SoundEffectsDemo /></Layout>} />
              <Route path="/roi-calculator" element={<Layout><ROICalculatorPage /></Layout>} />
              <Route path="/role-guard-demo" element={<Layout><RoleGuardDemo /></Layout>} />

              {/* Role-based Dashboard Routes */}
              <Route
                path="/admin-dashboard"
                element={
                  <Layout>
                    <RoleGuard requiredRoles={["admin"]}>
                      <AdminDashboard />
                    </RoleGuard>
                  </Layout>
                }
              />
              <Route
                path="/moderator-dashboard"
                element={
                  <Layout>
                    <RoleGuard requiredRoles={["moderator"]}>
                      <AdminDashboard />
                    </RoleGuard>
                  </Layout>
                }
              />
              <Route
                path="/vip-dashboard"
                element={
                  <Layout>
                    <RoleGuard requiredRoles={["vip"]}>
                      <Dashboard />
                    </RoleGuard>
                  </Layout>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <Layout>
                    <RoleGuard requiredRoles={["admin", "moderator"]}>
                      <AdminDashboard />
                    </RoleGuard>
                  </Layout>
                }
              />
              <Route path="/admin/panel" element={
                <Layout>
                  <RoleGuard requiredPermission="MANAGE_STAKING_TIERS">
                    <AdminPanel />
                  </RoleGuard>
                </Layout>
              } />
              <Route path="/admin/roles" element={
                <Layout>
                  <RoleGuard requiredPermission="MANAGE_USER_ROLES">
                    <RoleManagement />
                  </RoleGuard>
                </Layout>
              } />
              <Route path="/admin/analytics" element={
                <Layout>
                  <RoleGuard requiredPermission="VIEW_ANALYTICS">
                    <Analytics />
                  </RoleGuard>
                </Layout>
              } />
              <Route path="/admin/tiers" element={
                <Layout>
                  <RoleGuard requiredPermission="MANAGE_STAKING_TIERS">
                    <AdminTiers />
                  </RoleGuard>
                </Layout>
              } />
              <Route path="/admin/users" element={
                <Layout>
                  <RoleGuard requiredPermission="MANAGE_USER_ROLES">
                    <AdminUsers />
                  </RoleGuard>
                </Layout>
              } />
              <Route path="/admin/deposits" element={
                <Layout>
                  <RoleGuard requiredPermission="MANAGE_DEPOSITS">
                    <AdminDeposits />
                  </RoleGuard>
                </Layout>
              } />
              <Route path="/admin/referrals" element={
                <Layout>
                  <RoleGuard requiredPermission="MANAGE_REFERRALS">
                    <AdminReferrals />
                  </RoleGuard>
                </Layout>
              } />
              <Route path="/admin/mining" element={
                <Layout>
                  <RoleGuard requiredPermission="MANAGE_MINING">
                    <AdminMining />
                  </RoleGuard>
                </Layout>
              } />
              <Route path="/admin/withdrawals" element={
                <Layout>
                  <RoleGuard requiredPermission="MANAGE_WITHDRAWALS">
                    <AdminWithdrawals />
                  </RoleGuard>
                </Layout>
              } />
              <Route path="/admin/tasks" element={
                <Layout>
                  <RoleGuard requiredRoles={["admin", "moderator"]}>
                    <AdminTaskPanel />
                  </RoleGuard>
                </Layout>
              } />

              {/* Miscellaneous Routes */}
              {/* <Route path="/enhanced-staking" element={<Layout><EnhancedStaking /></Layout>} /> */}
              {/* <Route path="/staking-plans" element={<Layout><StakingPlans /></Layout>} /> */}
              {/* <Route path="/start-staking" element={<Layout><StartStaking /></Layout>} /> */}
              {/* <Route path="/admin/staking-plans" element={<Layout><AdminStakingPlans /></Layout>} /> */}

              {/* 404 Page */}
              <Route path="*" element={<NotFound />} />
                </Routes>
              </NotificationProvider>
              </AdminProvider>
            </AuthProvider>
          </SoundProvider>
        </BrowserRouter>
        <Toaster />
      </div>
    </QueryClientProvider>
  );
}

export default App;