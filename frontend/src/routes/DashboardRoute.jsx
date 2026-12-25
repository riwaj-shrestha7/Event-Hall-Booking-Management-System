import { useAuth } from "../hooks/useAuth";
import Dashboard from "../pages/Dashboard";
import CustomerDashboard from "../pages/CustomerDashboard";

export default function DashboardRoute() {
  const { user } = useAuth();
  return user.role === "customer" ? <CustomerDashboard /> : <Dashboard />;
}
