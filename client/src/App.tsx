import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { useTokenExpiry } from "./hooks/useAuth";
import { RoleGuard } from "./components/RoleGuard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Mining from "./pages/Mining";
import Tasks from "./pages/Tasks";
import Stake from "./pages/Stake";
import Wallet from "./pages/Wallet";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/not-found";

function AppContent() {
  // Check token expiry and auto-logout
  useTokenExpiry();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/mining" element={<Mining />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/stake" element={<Stake />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/admin" element={
            <RoleGuard requiredRoles={['admin', 'moderator']}>
              <AdminDashboard />
            </RoleGuard>
          } />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
