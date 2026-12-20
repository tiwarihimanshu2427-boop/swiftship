
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  MapPin,
  Truck,
  Wallet,
  Settings,
  LogOut,
  X,
  Zap,
  ChevronRight,
} from "lucide-react";
import { getUser, logoutUser } from "../services/api";

const menuItems = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { label: "Create Shipment", path: "/create-shipment", icon: PlusCircle },
  { label: "My Shipments", path: "/shipments", icon: Package },
  { label: "Track Parcel", path: "/tracking", icon: MapPin },
  { label: "Couriers", path: "/couriers", icon: Truck },
  { label: "My Wallet", path: "/wallet", icon: Wallet },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const navigate = useNavigate();
  const user = getUser();

  const handleLogout = () => {
    logoutUser();
    onClose?.();
    navigate("/", { replace: true });
  };

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col overflow-hidden border-r border-orange-400/10 bg-[#101827] text-white transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/[0.06] px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 shadow-lg shadow-orange-950/40">
              <Zap size={22} className="fill-white text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight">
                Swift<span className="text-orange-400">Ship</span>
              </h2>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">
                Customer workspace
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        <div className="mx-4 mt-5 shrink-0 rounded-2xl border border-orange-400/15 bg-gradient-to-br from-orange-500/15 to-transparent p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-sm font-black text-white">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">
                {user?.name || "Customer"}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {user?.email || "My account"}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-orange-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Customer account
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Shipping menu
          </p>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/dashboard"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                      isActive
                        ? "border border-orange-400/20 bg-orange-500/15 text-orange-300 shadow-sm shadow-orange-950/20"
                        : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={19}
                        className={
                          isActive
                            ? "text-orange-400"
                            : "text-slate-500 group-hover:text-orange-300"
                        }
                      />
                      <span className="flex-1">{item.label}</span>
                      {isActive && (
                        <ChevronRight size={16} className="text-orange-400" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <p className="mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Account
          </p>

          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-orange-500/15 text-orange-300"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
              }`
            }
          >
            <Settings size={19} />
            Settings
          </NavLink>
        </div>

        <div className="mx-4 mb-3 shrink-0 rounded-2xl border border-white/[0.06] bg-[#182438] p-4">
          <div className="mb-2 flex items-center gap-2">
            <Truck size={17} className="text-orange-400" />
            <p className="text-xs font-bold text-white">Need shipping help?</p>
          </div>
          <p className="text-[11px] leading-5 text-slate-400">
            Manage your parcels and track your deliveries from your workspace.
          </p>
          <NavLink
            to="/tracking"
            onClick={onClose}
            className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-orange-300 hover:text-orange-200"
          >
            Track a parcel <ChevronRight size={14} />
          </NavLink>
        </div>

        <div className="shrink-0 border-t border-white/[0.06] p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-400 transition hover:bg-rose-400/10 hover:text-rose-300"
          >
            <LogOut size={19} />
            Sign Out
          </button>
          <p className="mt-3 text-center text-[10px] text-slate-600">
            SwiftShip Customer Portal
          </p>
        </div>
      </aside>
    </>
  );
}
