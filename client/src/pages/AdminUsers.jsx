
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  Package,
  Mail,
  Phone,
  CalendarDays,
  UserRound,
  AlertCircle,
} from "lucide-react";
import { getAdminUsers } from "../services/api";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminUsers();

      setUsers(Array.isArray(response.users) ? response.users : []);
    } catch (err) {
      setError(err.message || "Unable to load customers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return users;

    return users.filter((user) =>
      `${user.name || ""} ${user.email || ""} ${user.phone || ""}`
        .toLowerCase()
        .includes(query)
    );
  }, [users, search]);

  const totalShipments = users.reduce(
    (sum, user) => sum + Number(user.totalShipments || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-7 text-white">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
            <Users size={15} />
            Platform Management
          </div>

          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            Customer Management
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            View and manage all registered SwiftShip customers.
          </p>
        </div>

        <button
          type="button"
          onClick={loadUsers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-5 py-3 text-sm font-bold text-cyan-300 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh Data
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="grid gap-4 sm:grid-cols-2">

        <div className="relative overflow-hidden rounded-2xl border border-cyan-400/15 bg-gradient-to-br from-[#132a3c] to-[#101c2e] p-5">
          <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full bg-cyan-400/5 blur-2xl" />

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400">
                Total Customers
              </p>
              <h2 className="mt-3 text-4xl font-black">
                {users.length}
              </h2>
              <p className="mt-2 text-xs text-cyan-300">
                Registered accounts
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10">
              <Users size={27} className="text-cyan-400" />
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-violet-400/15 bg-gradient-to-br from-[#22213d] to-[#101c2e] p-5">
          <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full bg-violet-400/5 blur-2xl" />

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400">
                Customer Shipments
              </p>
              <h2 className="mt-3 text-4xl font-black">
                {totalShipments}
              </h2>
              <p className="mt-2 text-xs text-violet-300">
                Across registered customers
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-400/10">
              <Package size={27} className="text-violet-400" />
            </div>
          </div>
        </div>

      </div>

      {/* CUSTOMER TABLE */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101c2e]">

        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 lg:flex-row lg:items-center">

          <div>
            <h2 className="text-lg font-bold">Registered Customers</h2>
            <p className="mt-1 text-xs text-slate-500">
              Customer account directory
            </p>
          </div>

          <div className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#0b1525] px-4 py-3 lg:max-w-sm">
            <Search size={18} className="shrink-0 text-slate-500" />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email or phone..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-xs text-cyan-400 hover:text-cyan-300"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="m-5 flex items-center gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
            <AlertCircle size={19} />
            <span className="flex-1">{error}</span>
            <button
              type="button"
              onClick={loadUsers}
              className="font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">

            <thead className="bg-[#0b1525]">
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Email Address</th>
                <th className="px-5 py-4">Phone Number</th>
                <th className="px-5 py-4">Shipments</th>
                <th className="px-5 py-4">Joined Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.05]">

              {loading && (
                <tr>
                  <td colSpan="5" className="px-5 py-16 text-center">
                    <RefreshCw
                      size={25}
                      className="mx-auto mb-3 animate-spin text-cyan-400"
                    />
                    <p className="text-sm text-slate-400">
                      Loading customer records...
                    </p>
                  </td>
                </tr>
              )}

              {!loading && !error && filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="transition hover:bg-cyan-400/[0.03]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/10 text-sm font-black text-cyan-300">
                        {(user.name || "U").charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <p className="text-sm font-bold text-white">
                          {user.name || "Unnamed Customer"}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-500">
                          Customer Account
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Mail size={15} className="text-slate-500" />
                      {user.email || "—"}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Phone size={15} className="text-slate-500" />
                      {user.phone || "—"}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/15 bg-cyan-400/10 px-3 py-1.5 text-sm font-bold text-cyan-300">
                      <Package size={14} />
                      {Number(user.totalShipments || 0)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <CalendarDays size={15} className="text-slate-500" />
                      {formatDate(user.createdAt)}
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && !error && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-5 py-16 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04]">
                      {search ? (
                        <Search size={25} className="text-slate-500" />
                      ) : (
                        <UserRound size={25} className="text-slate-500" />
                      )}
                    </div>

                    <p className="font-semibold text-slate-300">
                      {search ? "No matching customers" : "No customers found"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {search
                        ? "Try searching with another name, email or phone."
                        : "Registered customer records will appear here."}
                    </p>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] px-5 py-4">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-bold text-white">
              {loading ? 0 : filteredUsers.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-white">{users.length}</span>{" "}
            customers
          </p>

          <span className="text-xs font-semibold text-cyan-400">
            SwiftShip Administration
          </span>
        </div>

      </div>
    </div>
  );
}
