
import { useState } from "react";
import {
  User,
  Mail,
  ShieldCheck,
  LogOut,
  LockKeyhole,
  Settings,
  Server,
} from "lucide-react";
import { getAdminUser, logoutAdminUser } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function AdminSettings() {
  const navigate = useNavigate();
  const [user] = useState(() => getAdminUser());

  const handleLogout = () => {
    logoutAdminUser();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="space-y-7 text-white">
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/10 p-3">
            <Settings size={24} className="text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Admin Settings</h1>
            <p className="mt-1 text-sm text-slate-400">
              Manage your administrator account and security.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-[#101c2e] p-6">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10">
              <ShieldCheck size={28} className="text-cyan-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Administrator Profile</h2>
              <p className="text-sm text-slate-400">
                Your admin account information
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <Info
              icon={User}
              label="Full Name"
              value={user?.name || "Administrator"}
            />
            <Info
              icon={Mail}
              label="Email Address"
              value={user?.email || "Not available"}
            />
            <Info
              icon={ShieldCheck}
              label="Account Role"
              value={user?.role || "ADMIN"}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#101c2e] p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-cyan-500/10 p-3">
              <LockKeyhole size={23} className="text-cyan-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Security & Session</h2>
              <p className="text-sm text-slate-400">
                Administrator access information
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-slate-900/60 p-4">
              <div className="flex items-center gap-3">
                <Server className="text-cyan-400" size={20} />
                <div>
                  <p className="text-sm font-medium">Admin Portal</p>
                  <p className="mt-1 text-xs text-slate-400">
                    SwiftShip Administration
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900/60 p-4">
              <p className="text-sm font-medium">Session Status</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Admin session active
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/10 px-5 py-3 font-semibold text-red-400 transition hover:bg-red-500/20"
            >
              <LogOut size={18} />
              Sign Out from Admin
            </button>
          </div>
        </section>
      </div>

      <p className="text-xs text-slate-500">
        Profile editing and password management require additional backend
        functionality and are not enabled yet.
      </p>
    </div>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-4 rounded-xl bg-slate-900/60 p-4">
      <Icon size={20} className="shrink-0 text-cyan-400" />
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 break-all font-medium">{value}</p>
      </div>
    </div>
  );
}
