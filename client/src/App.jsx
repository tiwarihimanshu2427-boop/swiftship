
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";
import AdminLayout from "./layouts/AdminLayout";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

import Welcome from "./pages/Welcome";
import Auth from "./pages/Auth";
import AdminLogin from "./pages/AdminLogin";

import Dashboard from "./pages/Dashboard";
import CreateShipment from "./pages/CreateShipment";
import Shipments from "./pages/Shipments";
import ShipmentDetails from "./pages/ShipmentDetails";
import Tracking from "./pages/Tracking";
import Couriers from "./pages/Couriers";
import Wallet from "./pages/Wallet";
import Settings from "./pages/Settings";

import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminShipments from "./pages/AdminShipments";
import AdminCouriers from "./pages/AdminCouriers";
import AdminTransactions from "./pages/AdminTransactions";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminSettings from "./pages/AdminSettings";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC ENTRY PAGE */}
        <Route path="/" element={<Welcome />} />

        {/* LOGIN PAGES */}
        <Route path="/login" element={<Auth />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* CUSTOMER PANEL */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/create-shipment" element={<CreateShipment />} />
            <Route path="/shipments" element={<Shipments />} />
            <Route path="/shipments/:id" element={<ShipmentDetails />} />
            <Route path="/tracking" element={<Tracking />} />
            <Route path="/couriers" element={<Couriers />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>

        {/* ADMIN PANEL */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/shipments" element={<AdminShipments />} />
            <Route path="/admin/couriers" element={<AdminCouriers />} />
            <Route path="/admin/transactions" element={<AdminTransactions />} />
            <Route path="/admin/analytics" element={<AdminAnalytics />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
