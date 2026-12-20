
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Truck,
  Zap,
  UserRound,
  Package,
  MapPin,
} from "lucide-react";
import { loginUser, registerUser } from "../services/api";

export default function Auth() {
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    company: "",
  });

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        await registerUser({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim(),
          company: form.company.trim(),
        });

        setIsRegister(false);
        setForm({
          name: "",
          email: form.email.trim(),
          password: "",
          phone: "",
          company: "",
        });

        alert("Account created successfully! Please login.");
      } else {
        const response = await loginUser(
          form.email.trim(),
          form.password
        );

        const user = response?.user;

        if (user?.role && user.role !== "USER") {
          setError("Please use the administrator login for this account.");
          return;
        }

        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#080f1d] text-white">
      {/* LEFT SECTION */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-orange-400/10 bg-gradient-to-br from-[#251e25] via-[#111827] to-[#080f1d] p-12 lg:flex">
        <div className="absolute -left-24 top-40 h-72 w-72 rounded-full bg-orange-500/10 blur-[100px]" />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 shadow-lg shadow-orange-950/40">
            <Truck size={25} className="text-white" />
          </div>
          <span className="text-2xl font-black tracking-wide">
            Swift<span className="text-orange-400">Ship</span>
          </span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-400/10 px-4 py-2 text-sm text-orange-300">
            <Zap size={15} />
            Customer Shipping Portal
          </div>

          <h1 className="mb-6 text-5xl font-bold leading-tight">
            Shipping made
            <span className="text-orange-400"> simple.</span>
            <br />
            Business made
            <span className="text-orange-400"> faster.</span>
          </h1>

          <p className="text-lg leading-8 text-slate-400">
            Manage your shipments, track deliveries and simplify
            your logistics operations from one powerful dashboard.
          </p>

          <div className="mt-12 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <Package className="mb-3 text-orange-400" size={25} />
              <p className="font-semibold">Easy Shipping</p>
              <p className="mt-1 text-sm text-slate-500">
                Create and manage shipments.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <MapPin className="mb-3 text-orange-400" size={25} />
              <p className="font-semibold">Parcel Tracking</p>
              <p className="mt-1 text-sm text-slate-500">
                Check your shipment status.
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-sm text-slate-600">
          © 2026 SwiftShip. All rights reserved.
        </p>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* MOBILE LOGO */}
          <Link to="/" className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500">
              <Truck size={23} className="text-white" />
            </div>
            <span className="text-xl font-black">
              Swift<span className="text-orange-400">Ship</span>
            </span>
          </Link>

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-400/10 px-4 py-2 text-xs font-bold tracking-wider text-orange-300">
            <UserRound size={15} />
            CUSTOMER PORTAL
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-orange-400">
            {isRegister ? "Create your account" : "Welcome back"}
          </p>

          <h2 className="mb-3 text-3xl font-bold">
            {isRegister ? "Join SwiftShip" : "Customer Login"}
          </h2>

          <p className="mb-8 text-sm leading-6 text-slate-400">
            {isRegister
              ? "Create your account and start managing your shipments."
              : "Enter your details to access your shipping dashboard."}
          </p>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <>
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#111c2e] px-4 py-3.5 outline-none transition focus:border-orange-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    autoComplete="tel"
                    className="w-full rounded-xl border border-white/10 bg-[#111c2e] px-4 py-3.5 outline-none transition focus:border-orange-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Company Name
                  </label>
                  <input
                    type="text"
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    placeholder="Your company (optional)"
                    autoComplete="organization"
                    className="w-full rounded-xl border border-white/10 bg-[#111c2e] px-4 py-3.5 outline-none transition focus:border-orange-400"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="username"
                required
                className="w-full rounded-xl border border-white/10 bg-[#111c2e] px-4 py-3.5 outline-none transition focus:border-orange-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                minLength={8}
                className="w-full rounded-xl border border-white/10 bg-[#111c2e] px-4 py-3.5 outline-none transition focus:border-orange-400"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-4 font-bold text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Create Customer Account"
                  : "Login to Dashboard"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-400">
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister((prev) => !prev);
                setError("");
              }}
              className="ml-2 font-semibold text-orange-400 hover:text-orange-300 hover:underline"
            >
              {isRegister ? "Login" : "Register"}
            </button>
          </p>

          <div className="mt-7 border-t border-white/10 pt-6 text-center">
            <Link
              to="/"
              className="text-sm text-slate-500 transition hover:text-orange-400"
            >
              ← Back to Welcome Page
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
