
import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Package,
  Truck,
  Wallet,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { getAdminUser, logoutAdminUser } from "../services/api";

const menu = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { name: "Users", path: "/admin/users", icon: Users },
  { name: "Shipments", path: "/admin/shipments", icon: Package },
  { name: "Couriers", path: "/admin/couriers", icon: Truck },
  { name: "Transactions", path: "/admin/transactions", icon: Wallet },
  { name: "Analytics", path: "/admin/analytics", icon: BarChart3 },
  { name: "Settings", path: "/admin/settings", icon: Settings },
];

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const user = getAdminUser();

  const logout = () => {
    logoutAdminUser();
    navigate("/admin/login", { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-[#0b1423]">
      <div className="flex h-20 items-center justify-between border-b border-white/[0.07] px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400 text-[#07111e]">
            <Truck size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">
              Swift<span className="text-cyan-400">Ship</span>
            </h1>
            <p className="text-[10px] uppercase tracking-[2px] text-slate-500">
              Admin Panel
            </p>
          </div>
        </div>

        <button
          onClick={() => setMobileOpen(false)}
          className="text-slate-400 lg:hidden"
        >
          <X size={21} />
        </button>
      </div>

      <div className="px-5 pb-3 pt-7">
        <p className="text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
          Main Menu
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {menu.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-cyan-400 text-[#07111e]"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/[0.07] p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-400/10 text-cyan-400">
            <ShieldCheck size={20} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user?.name || "Administrator"}
            </p>
            <p className="text-xs text-slate-500">Full access</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-rose-400 hover:bg-rose-400/10"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080f1d] text-white">
      {mobileOpen && (
        <button
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
        />
      )}

      <aside className="fixed inset-y-0 left-0 z-50 hidden w-[260px] border-r border-white/[0.07] lg:block">
        {sidebar}
      </aside>

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[260px] border-r border-white/[0.07] transition-transform lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebar}
      </aside>

      <div className="min-h-screen lg:ml-[260px]">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/[0.06] bg-[#0b1423]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-white/10 p-2 text-slate-300 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-white">Admin Panel</h2>
              <p className="text-xs text-slate-500">
                Manage your SwiftShip platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.location.reload()}
              title="Refresh page"
              className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5 text-slate-400 hover:text-cyan-400"
            >
              <RefreshCw size={18} />
            </button>

            <button className="relative rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5 text-slate-400">
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-400" />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-400/10 font-bold text-cyan-400">
              {(user?.name || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="mx-auto min-h-[calc(100vh-80px)] max-w-[1600px] p-4 text-white sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
