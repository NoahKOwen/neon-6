import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Mining from "./pages/Mining";
import Tasks from "./pages/Tasks";
import Stake from "./pages/Stake";
import Wallet from "./pages/Wallet";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/mining" element={<Mining />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/stake" element={<Stake />} />
        <Route path="/wallet" element={<Wallet />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
