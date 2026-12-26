import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import TermsAndConditions from "./pages/TermsAndConditions";
import DashboardRoute from "./routes/DashboardRoute";
import HallManagement from "./pages/HallManagement";
import BookHall from "./pages/BookHall";
import CoordinatorLayout from "./components/layout/CoordinatorLayout";
import CoordinatorDashboard from "./pages/coordinator/Dashboard";
import CoordinatorEvents from "./pages/coordinator/Events";
import CoordinatorSchedule from "./pages/coordinator/Schedule";
import CoordinatorNotifications from "./pages/coordinator/Notifications";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";
import RoleRoute from "./routes/RoleRoute";
import AvatarRoute from "./routes/AvatarRoute";
import TopBar from "./components/layout/TopBar";
import Profile from "./pages/Profile";
import AdminBookings from "./pages/AdminBookings";
import AdminVenues from "./pages/AdminVenues";
import CoordinatorVenue from "./pages/coordinator/Venue";
import AdminPayments from "./pages/AdminPayments";
import AdminNotifications from "./pages/AdminNotifications";
import MyBookings from "./pages/MyBookings";
import Saved from "./pages/Saved";
import Notifications from "./pages/Notifications";
import HallImages from "./pages/HallImages";
import "./App.css";

function App() {
  return (
    <Routes>

      {/* Landing Page */}
      <Route path="/" element={<Home />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<TopBar />}>
          <Route path="/profile" element={<Profile />} />
          <Route element={<AvatarRoute />}>
            <Route element={<RoleRoute roles={["admin"]} />}>
                            <Route path="/admin/hall-images" element={<HallImages />} />
            </Route>
          </Route>
        </Route>

        <Route element={<AvatarRoute />}>
          <Route element={<RoleRoute roles={["admin", "customer"]} />}>
            <Route path="/dashboard" element={<DashboardRoute />} />
          </Route>
          <Route element={<RoleRoute roles={["admin"]} />}>
            <Route path="/hall-management" element={<HallManagement />} />
            <Route path="/admin/bookings" element={<AdminBookings />} />
            <Route path="/admin/venues" element={<AdminVenues />} />
            <Route path="/admin/payments" element={<AdminPayments />} />
            <Route path="/admin/notifications" element={<AdminNotifications />} />
          </Route>
          <Route element={<RoleRoute roles={["customer"]} />}>
            <Route path="/halls" element={<BookHall />} />
            <Route path="/book-hall" element={<BookHall />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>
          <Route element={<RoleRoute roles={["technician"]} />}>
            <Route element={<CoordinatorLayout />}>
              <Route path="/coordinator-dashboard" element={<CoordinatorDashboard />} />
              <Route path="/coordinator/events" element={<CoordinatorEvents />} />
              <Route path="/coordinator/schedule" element={<CoordinatorSchedule />} />
              <Route path="/coordinator/venues" element={<CoordinatorVenue />} />
              <Route path="/coordinator/notifications" element={<CoordinatorNotifications />} />
              <Route path="/technician-tasks" element={<Navigate to="/coordinator/events" replace />} />
            </Route>
          </Route>
        </Route>
      </Route>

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