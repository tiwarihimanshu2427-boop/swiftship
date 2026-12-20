
import { Link } from "react-router-dom";
import {
  Zap,
  UserRound,
  ShieldCheck,
  ArrowRight,
  Package,
  Truck,
  MapPin,
  Activity,
  Globe2,
} from "lucide-react";

export default function Welcome() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080f1d] px-5 py-12 text-white">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-orange-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-[100px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/5 blur-[100px]" />

      <div className="relative z-10 w-full max-w-5xl">
        <header className="mb-12 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 shadow-xl shadow-orange-950/40">
            <Zap size={34} className="fill-white" />
          </div>

          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            Swift<span className="text-orange-400">Ship</span>
          </h1>

          <p className="mt-4 text-sm text-slate-400 sm:text-base">
            One platform. Multiple couriers. Smarter shipping.
          </p>

          <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-slate-400">
            <Activity size={14} className="text-emerald-400" />
            Your shipping operations, simplified
          </div>

          <h2 className="mt-8 text-2xl font-bold sm:text-3xl">
            Welcome to SwiftShip
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Select your portal to continue
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <Link
            to="/login"
            className="group rounded-3xl border border-orange-400/20 bg-gradient-to-br from-[#251e25] to-[#111c2c] p-7 transition duration-300 hover:-translate-y-2 hover:border-orange-400/50 hover:shadow-2xl hover:shadow-orange-950/20 sm:p-9"
          >
            <div className="mb-7 flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-400">
                <UserRound size={28} />
              </div>
              <ArrowRight
                size={23}
                className="text-slate-500 transition group-hover:translate-x-2 group-hover:text-orange-400"
              />
            </div>

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
              Customer Portal
            </span>

            <h3 className="mt-3 text-2xl font-black">
              Ship with SwiftShip
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Create shipments, track parcels, manage deliveries and view
              your shipping activity.
            </p>

            <div className="mt-7 space-y-3 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <Package size={17} className="text-orange-400" />
                Create and manage shipments
              </div>
              <div className="flex items-center gap-3">
                <MapPin size={17} className="text-orange-400" />
                Track your parcels
              </div>
              <div className="flex items-center gap-3">
                <Truck size={17} className="text-orange-400" />
                Manage deliveries
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-extrabold text-white transition group-hover:bg-orange-400">
              Customer Login <ArrowRight size={17} />
            </div>
          </Link>

          <Link
            to="/admin/login"
            className="group rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#152a39] to-[#111c2c] p-7 transition duration-300 hover:-translate-y-2 hover:border-cyan-400/50 hover:shadow-2xl hover:shadow-cyan-950/20 sm:p-9"
          >
            <div className="mb-7 flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-300">
                <ShieldCheck size={28} />
              </div>
              <ArrowRight
                size={23}
                className="text-slate-500 transition group-hover:translate-x-2 group-hover:text-cyan-300"
              />
            </div>

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
              Administration
            </span>

            <h3 className="mt-3 text-2xl font-black">
              Admin Control Center
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Manage platform users, monitor shipments and oversee
              SwiftShip operations.
            </p>

            <div className="mt-7 space-y-3 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <UserRound size={17} className="text-cyan-300" />
                Manage platform users
              </div>
              <div className="flex items-center gap-3">
                <Package size={17} className="text-cyan-300" />
                Monitor all shipments
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck size={17} className="text-cyan-300" />
                Platform administration
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3.5 text-sm font-extrabold text-[#071522] transition group-hover:bg-cyan-300">
              Admin Login <ArrowRight size={17} />
            </div>
          </Link>
        </div>

        <footer className="mt-10 flex flex-col items-center justify-center gap-3 text-xs text-slate-600 sm:flex-row">
          <span className="flex items-center gap-2">
            <Globe2 size={14} />
            SwiftShip Shipping Platform
          </span>
          <span className="hidden sm:inline">|</span>
          <span>Copyright 2026 SwiftShip. All rights reserved.</span>
        </footer>
      </div>
    </div>
  );
}
