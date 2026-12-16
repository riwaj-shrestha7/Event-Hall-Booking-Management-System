import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import TermsAndConditions from "./pages/TermsAndConditions";
import Dashboard from "./pages/Dashboard";
import HallManagement from "./pages/HallManagement";
import CustomerBooking from "./pages/CustomerBooking";
import TechnicianTasks from "./pages/TechnicianTasks";
import "./App.css";

function App() {
  return (
    <Routes>

      {/* Landing Page */}
      <Route path="/" element={<Home />} />

      {/* Login Page */}
      <Route path="/login" element={<Login />} />

      {/* Register Page */}
      <Route path="/register" element={<Register />} />

      {/* Dashboard Page */}
      <Route path="/dashboard" element={<Dashboard />} />

      <Route path="/hall-management" element={<HallManagement />} />
      <Route path="/book-hall" element={<Dashboard initialView="booking" />} />
      <Route path="/halls" element={<CustomerBooking view="halls" />} />
      <Route path="/technician-tasks" element={<TechnicianTasks />} />
      <Route path="/coordinator-dashboard" element={<TechnicianTasks />} />

      {/* Terms and Conditions */}
      <Route
        path="/terms"
        element={<TermsAndConditions />}
      />

      {/* Unknown Page */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;
