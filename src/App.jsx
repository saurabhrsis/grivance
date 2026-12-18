import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router";
import { useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { syncLiveData } from "./services/sync";

import PublicLayout from "./components/PublicLayout";
import Home from "./pages/public/Home";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";
import Departments from "./pages/public/Departments";
import Gallery from "./pages/public/Gallery";
import Faq from "./pages/public/Faq";
import RaiseComplaint from "./pages/public/RaiseComplaint";
import TrackComplaint from "./pages/public/TrackComplaint";
import Terms from "./pages/public/Terms";
import Privacy from "./pages/public/Privacy";

import SignIn from "./pages/auth/SignIn";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

import DashboardLayout from "./pages/dashboard/DashboardLayout";
import Overview from "./pages/dashboard/Overview";
import ComplaintsPanel from "./pages/dashboard/ComplaintsPanel";
import Escalated from "./pages/dashboard/Escalated";
import CrudPanel from "./pages/dashboard/CrudPanel";
import Notifications from "./pages/dashboard/Notifications";
import Reports from "./pages/dashboard/Reports";
import RaiseComplaintCC from "./pages/dashboard/RaiseComplaintCC";
import AssignedDepartments from "./pages/dashboard/AssignedDepartments";
import Profile from "./pages/dashboard/Profile";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

/** Pull live API data into the shared store once on boot (sample data as fallback). */
function LiveSync() {
  useEffect(() => {
    syncLiveData().catch(() => {});
  }, []);
  return null;
}

function Private({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <LiveSync />
      <ScrollToTop />
      <Routes>
        {/* Public portal */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/raise-complaint" element={<RaiseComplaint />} />
          <Route path="/track-complaint" element={<TrackComplaint />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
        </Route>

        {/* Auth */}
        <Route path="/login" element={<SignIn />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Office dashboard */}
        <Route
          path="/dashboard"
          element={
            <Private>
              <DashboardLayout />
            </Private>
          }
        >
          <Route index element={<Overview />} />
          <Route path="complaints" element={<ComplaintsPanel />} />
          <Route path="complaints/:status" element={<ComplaintsPanel />} />
          <Route path="escalated" element={<Escalated />} />
          <Route path="departments" element={<CrudPanel kind="departments" />} />
          <Route path="sub-departments" element={<CrudPanel kind="subDepartments" />} />
          <Route path="posts" element={<CrudPanel kind="posts" />} />
          <Route path="users" element={<CrudPanel kind="users" />} />
          <Route path="super-users" element={<CrudPanel kind="superUsers" />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="reports" element={<Reports />} />
          <Route path="raise-complaint" element={<RaiseComplaintCC />} />
          <Route path="assigned-departments" element={<AssignedDepartments />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
