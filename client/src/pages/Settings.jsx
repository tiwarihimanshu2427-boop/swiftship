
import { useState } from "react";
import {
  User,
  Building2,
  Bell,
  ShieldCheck,
  Lock,
  Mail,
  Phone,
  Package,
  Truck,
  LogOut,
  Info,
} from "lucide-react";

import { getUser, logoutUser } from "../services/api";
import { Link, useNavigate } from "react-router-dom";

const defaultNotifications = {
  shipment: true,
  delivery: true,
  email: false,
};

export default function Settings() {
  const navigate = useNavigate();
  const user = getUser();

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("swiftship_notifications");
      return saved ? JSON.parse(saved) : defaultNotifications;
    } catch {
      return defaultNotifications;
    }
  });

  const handleNotification = (key) => {
    const updated = {
      ...notifications,
      [key]: !notifications[key],
    };

    setNotifications(updated);
    localStorage.setItem(
      "swiftship_notifications",
      JSON.stringify(updated)
    );
  };

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="mb-2 text-sm font-semibold text-orange-400">
          ACCOUNT PREFERENCES
        </p>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="mt-2 text-gray-400">
          Manage your SwiftShip account and preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6 xl:col-span-2">
          <div className="mb-7 flex items-center gap-3">
            <User className="text-orange-400" size={23} />
            <h2 className="text-xl font-semibold text-white">
              Account Information
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <ProfileItem
              icon={<User size={18} />}
              label="Full Name"
              value={user?.name}
            />

            <ProfileItem
              icon={<Mail size={18} />}
              label="Email Address"
              value={user?.email}
            />

            <ProfileItem
              icon={<Phone size={18} />}
              label="Phone Number"
              value={user?.phone}
            />

            <ProfileItem
              icon={<Building2 size={18} />}
              label="Company"
              value={user?.company}
            />

            <ProfileItem
              icon={<ShieldCheck size={18} />}
              label="Account Role"
              value={user?.role}
            />
          </div>

          <div className="mt-7 rounded-xl border border-gray-800 bg-[#0b1423] p-4">
            <div className="flex gap-3">
              <Info size={19} className="shrink-0 text-orange-400" />
              <p className="text-sm leading-6 text-gray-400">
                Profile information is currently displayed from your account
                session. Profile editing will be enabled after the backend
                profile update API is implemented.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
          <div className="mb-7 flex items-center gap-3">
            <Bell className="text-orange-400" size={23} />
            <h2 className="text-xl font-semibold text-white">
              Preferences
            </h2>
          </div>

          <div className="space-y-6">
            <NotificationOption
              label="Shipment Updates"
              description="Preference for shipment notifications"
              checked={notifications.shipment}
              onChange={() => handleNotification("shipment")}
            />

            <NotificationOption
              label="Delivery Updates"
              description="Preference for delivery notifications"
              checked={notifications.delivery}
              onChange={() => handleNotification("delivery")}
            />

            <NotificationOption
              label="Email Notifications"
              description="Preference for email alerts"
              checked={notifications.email}
              onChange={() => handleNotification("email")}
            />
          </div>

          <p className="mt-6 border-t border-gray-800 pt-4 text-xs leading-5 text-gray-500">
            Preferences are saved in this browser. Actual email and push
            notifications are not connected yet.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6 xl:col-span-2">
          <div className="mb-6 flex items-center gap-3">
            <ShieldCheck className="text-orange-400" size={23} />
            <h2 className="text-xl font-semibold text-white">
              Security & Privacy
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-orange-500/10 p-3">
                <Lock className="text-orange-400" size={22} />
              </div>
              <div>
                <p className="font-medium text-white">Account Password</p>
                <p className="mt-1 text-sm text-gray-500">
                  Password is securely managed by the authentication system.
                </p>
              </div>
            </div>
            <span className="rounded-full bg-orange-500/10 px-3 py-2 text-xs text-orange-400">
              Password change unavailable
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
          <div className="mb-5 flex items-center gap-3">
            <Package className="text-orange-400" size={22} />
            <h2 className="text-lg font-semibold text-white">
              Platform Information
            </h2>
          </div>

          <p className="font-semibold text-white">
            SwiftShip Courier Aggregator
          </p>
          <p className="mt-2 text-sm text-gray-400">
            Customer Shipping Portal
          </p>
          <p className="mt-4 text-xs text-gray-500">Version 1.0.0</p>
        </div>

        <div className="rounded-2xl border border-red-500/20 bg-[#111827] p-6 xl:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-white">Sign Out</h2>
              <p className="mt-1 text-sm text-gray-400">
                Sign out of your SwiftShip customer account.
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl bg-red-500/10 px-5 py-3 font-semibold text-red-400 transition hover:bg-red-500/20"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileItem({ icon, label, value }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
        {icon}
        {label}
      </div>
      <p className="break-words font-medium text-white">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function NotificationOption({ label, description, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-5 w-5 accent-orange-500"
      />
    </label>
  );
}
