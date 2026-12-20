
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ShieldCheck,
  LockKeyhole,
  Mail,
  ArrowRight,
  Truck,
} from "lucide-react";
import { adminLoginUser } from "../services/api";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await adminLoginUser(email.trim(), password);

      if (response?.user?.role && response.user.role !== "ADMIN") {
        setError("This account does not have administrator access.");
        return;
      }

      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Admin login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080d18] p-5 text-white">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-[#0d1626] shadow-2xl lg:grid-cols-2">
        {/* LEFT PANEL */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-[#17243c] via-[#111a2d] to-[#0b1220] p-12 lg:flex">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400">
              <Truck className="text-slate-950" size={25} />
            </div>
            <span className="text-2xl font-bold">
              Swift<span className="text-cyan-400">Ship</span>
            </span>
          </Link>

          <div>
            <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10">
              <ShieldCheck className="text-cyan-400" size={35} />
            </div>

            <h1 className="mb-5 text-4xl font-bold leading-tight">
              Control your
              <span className="text-cyan-400"> shipping empire.</span>
            </h1>

            <p className="leading-7 text-slate-400">
              Manage customers, shipments and platform operations
              from your secure administrator workspace.
            </p>
          </div>

          <p className="text-sm text-slate-600">
            © 2026 SwiftShip Administration Portal
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex flex-col justify-center p-7 sm:p-12 lg:p-14">
          <Link to="/" className="mb-10 flex items-center gap-3 lg:hidden">
            <Truck className="text-cyan-400" size={30} />
            <span className="text-xl font-bold">
              Swift<span className="text-cyan-400">Ship</span>
            </span>
          </Link>

          <div className="mb-8">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold tracking-wider text-cyan-300">
              <ShieldCheck size={15} />
              ADMINISTRATOR ACCESS
            </div>

            <h2 className="mb-3 text-3xl font-bold">
              Admin Login
            </h2>

            <p className="text-slate-400">
              Sign in using your authorized administrator account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Admin Email
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#131e30] px-4 focus-within:border-cyan-400">
                <Mail size={18} className="text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  autoComplete="username"
                  required
                  className="w-full bg-transparent py-4 text-white outline-none placeholder:text-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#131e30] px-4 focus-within:border-cyan-400">
                <LockKeyhole size={18} className="text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  required
                  className="w-full bg-transparent py-4 text-white outline-none placeholder:text-slate-600"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 py-4 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Authenticating..." : "Access Admin Dashboard"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="mt-8 border-t border-white/10 pt-6 text-center">
            <Link
              to="/login"
              className="text-sm text-slate-400 hover:text-cyan-400"
            >
              ← Back to Customer Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
