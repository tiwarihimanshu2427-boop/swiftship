
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Package,
  Eye,
  RefreshCw,
  AlertCircle,
  Truck,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getMyShipments } from "../services/api";

const statusLabels = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const statusColors = {
  PENDING: "bg-amber-500/10 text-amber-400",
  CONFIRMED: "bg-blue-500/10 text-blue-400",
  PROCESSING: "bg-indigo-500/10 text-indigo-400",
  SHIPPED: "bg-cyan-500/10 text-cyan-400",
  OUT_FOR_DELIVERY: "bg-orange-500/10 text-orange-400",
  DELIVERED: "bg-emerald-500/10 text-emerald-400",
  CANCELLED: "bg-red-500/10 text-red-400",
};

export default function Shipments() {
  const [shipments, setShipments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadShipments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyShipments();
      setShipments(
        Array.isArray(response.shipments) ? response.shipments : []
      );
    } catch (err) {
      setError(err.message || "Unable to load your shipments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShipments();
  }, [loadShipments]);

  const filteredShipments = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return shipments.filter((item) => {
      const matchesSearch = [
        item.trackingNumber,
        item.senderName,
        item.receiverName,
        item.pickupCity,
        item.deliveryCity,
        item.courier,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(searchText));

      const matchesStatus =
        statusFilter === "ALL" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [shipments, search, statusFilter]);

  const stats = useMemo(
    () => ({
      total: shipments.length,
      pending: shipments.filter((item) =>
        ["PENDING", "CONFIRMED", "PROCESSING"].includes(item.status)
      ).length,
      transit: shipments.filter((item) =>
        ["SHIPPED", "OUT_FOR_DELIVERY"].includes(item.status)
      ).length,
      delivered: shipments.filter((item) => item.status === "DELIVERED")
        .length,
    }),
    [shipments]
  );

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  return (
    <div className="space-y-7 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">My Shipments</h1>
          <p className="mt-2 text-sm text-slate-400">
            View and track shipments created from your account.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={loadShipments}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-300 hover:bg-white/[0.08] disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <Link
            to="/create-shipment"
            className="rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white hover:bg-orange-400"
          >
            + Create Shipment
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Shipments"
          value={stats.total}
          icon={Package}
          color="text-orange-400"
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock3}
          color="text-amber-400"
        />
        <StatCard
          title="In Transit"
          value={stats.transit}
          icon={Truck}
          color="text-cyan-400"
        />
        <StatCard
          title="Delivered"
          value={stats.delivered}
          icon={CheckCircle2}
          color="text-emerald-400"
        />
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101c2e]">
        <div className="flex flex-col gap-4 border-b border-white/10 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold">Shipment Records</h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredShipments.length} shipment(s) found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0b1423] px-3 py-2.5 sm:min-w-64">
              <Search size={17} className="text-slate-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tracking, city, name..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#0b1423] px-4 py-2.5 text-sm text-white outline-none focus:border-orange-400"
            >
              <option value="ALL">All Status</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-16 text-slate-400">
            <RefreshCw size={20} className="animate-spin" />
            Loading your shipments...
          </div>
        ) : filteredShipments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 rounded-2xl bg-orange-500/10 p-5">
              <Package size={32} className="text-orange-400" />
            </div>
            <h3 className="font-bold">No shipments found</h3>
            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {shipments.length === 0
                ? "You haven't created any shipments yet."
                : "Try changing your search or status filter."}
            </p>
            {shipments.length === 0 && (
              <Link
                to="/create-shipment"
                className="mt-5 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-400"
              >
                Create Your First Shipment
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4">Tracking Number</th>
                  <th className="px-5 py-4">Receiver</th>
                  <th className="px-5 py-4">Route</th>
                  <th className="px-5 py-4">Courier</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredShipments.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-white/[0.06] text-sm text-slate-300 transition hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-5">
                      <div className="flex items-center gap-2 font-semibold text-white">
                        <Package size={16} className="text-orange-400" />
                        {item.trackingNumber}
                      </div>
                    </td>

                    <td className="px-5 py-5">
                      {item.receiverName || "—"}
                    </td>

                    <td className="px-5 py-5">
                      <div>{item.pickupCity || "—"}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        To {item.deliveryCity || "—"}
                      </div>
                    </td>

                    <td className="px-5 py-5">
                      {item.courier || "Not assigned"}
                    </td>

                    <td className="px-5 py-5">
                      {formatDate(item.createdAt)}
                    </td>

                    <td className="px-5 py-5">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusColors[item.status] ||
                          "bg-slate-500/10 text-slate-400"
                        }`}
                      >
                        {statusLabels[item.status] || item.status}
                      </span>
                    </td>

                    <td className="px-5 py-5 font-semibold text-white">
                      {formatAmount(item.amount)}
                    </td>

                    <td className="px-5 py-5">
                      <Link
                        to={`/shipments/${item.id}`}
                        className="inline-flex items-center gap-2 font-semibold text-orange-400 hover:text-orange-300"
                      >
                        <Eye size={16} />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#101c2e] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon size={21} className={color} />
      </div>
      <p className="mt-4 text-3xl font-bold text-white">{value}</p>
    </div>
  );
}
