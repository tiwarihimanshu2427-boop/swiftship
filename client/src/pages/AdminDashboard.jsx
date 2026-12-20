
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Package,
  IndianRupee,
  Activity,
  RefreshCw,
  ArrowUpRight,
  ArrowRight,
  Clock3,
  CheckCircle2,
  Truck,
  AlertCircle,
  MapPin,
  ShieldCheck,
  Search,
} from "lucide-react";
import { getAdminDashboard } from "../services/api";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const number = (value) =>
  new Intl.NumberFormat("en-IN").format(Number(value) || 0);

const getStatusStyle = (status = "") => {
  const value = status.toUpperCase();

  if (["DELIVERED", "COMPLETED"].includes(value))
    return "bg-emerald-400/10 text-emerald-400 border-emerald-400/20";

  if (["CANCELLED", "FAILED"].includes(value))
    return "bg-rose-400/10 text-rose-400 border-rose-400/20";

  if (["OUT_FOR_DELIVERY", "SHIPPED", "IN_TRANSIT"].includes(value))
    return "bg-cyan-400/10 text-cyan-300 border-cyan-400/20";

  return "bg-amber-400/10 text-amber-300 border-amber-400/20";
};

const formatStatus = (status = "PENDING") =>
  status.replaceAll("_", " ");

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setError("");
      const response = await getAdminDashboard();
      setDashboard(response?.dashboard || response?.data || response);
    } catch (err) {
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = dashboard?.stats || dashboard || {};
  const shipments = Array.isArray(dashboard?.recentShipments)
    ? dashboard.recentShipments
    : Array.isArray(dashboard?.shipments)
      ? dashboard.shipments.slice(0, 6)
      : [];

  const statusCounts = useMemo(() => {
    const counts = {};
    shipments.forEach((shipment) => {
      const status = (shipment.status || "PENDING").toUpperCase();
      counts[status] = (counts[status] || 0) + 1;
    });
    return counts;
  }, [shipments]);

  const totalShipments = Number(
    stats.totalShipments ?? stats.shipmentCount ?? 0
  );
  const totalUsers = Number(stats.totalUsers ?? stats.userCount ?? 0);
  const activeShipments = Number(
    stats.activeShipments ??
      stats.inTransit ??
      stats.pendingShipments ??
      0
  );
  const revenue = Number(
    stats.totalRevenue ?? stats.revenue ?? stats.totalAmount ?? 0
  );

  const cards = [
    {
      label: "Total Users",
      value: number(totalUsers),
      icon: Users,
      color: "text-cyan-300",
      bg: "bg-cyan-400/10",
      note: "Registered customers",
    },
    {
      label: "Total Shipments",
      value: number(totalShipments),
      icon: Package,
      color: "text-violet-300",
      bg: "bg-violet-400/10",
      note: "Platform shipments",
    },
    {
      label: "Active Shipments",
      value: number(activeShipments),
      icon: Truck,
      color: "text-amber-300",
      bg: "bg-amber-400/10",
      note: "Currently in progress",
    },
    {
      label: "Total Revenue",
      value: money(revenue),
      icon: IndianRupee,
      color: "text-emerald-300",
      bg: "bg-emerald-400/10",
      note: "Available dashboard figure",
    },
  ];

  return (
    <div className="space-y-7">
      {/* PAGE HEADING */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-cyan-400/15 bg-gradient-to-r from-[#10283a] via-[#102235] to-[#111b30] p-5 sm:p-7 lg:flex-row lg:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">
            <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
            SwiftShip Control Center
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Platform Overview
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Monitor platform activity, customers and shipment operations from
            one central dashboard.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-cyan-300/20 bg-cyan-400/10 px-4 py-3 text-sm font-bold text-cyan-200 transition hover:bg-cyan-400/20 disabled:opacity-50 lg:self-center"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh Data
        </button>
      </section>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-300">
          <AlertCircle size={19} />
          {error}
          <button
            onClick={loadDashboard}
            className="ml-auto font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="group rounded-2xl border border-white/[0.07] bg-[#111d30] p-5 transition hover:-translate-y-1 hover:border-cyan-400/30"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${card.bg}`}>
                  <Icon size={21} className={card.color} />
                </div>
                <ArrowUpRight
                  size={18}
                  className="text-slate-600 transition group-hover:text-cyan-300"
                />
              </div>
              <p className="mt-5 text-sm font-medium text-slate-400">
                {card.label}
              </p>
              <h2 className="mt-1 break-words text-2xl font-black text-white">
                {loading ? "..." : card.value}
              </h2>
              <p className="mt-2 text-xs text-slate-500">{card.note}</p>
            </div>
          );
        })}
      </section>

      {/* OPERATIONS + STATUS */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-white/[0.07] bg-[#111d30] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
                Operations
              </p>
              <h2 className="mt-2 text-xl font-bold text-white">
                Shipment Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest shipment activity available from the dashboard.
              </p>
            </div>
            <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
              <Activity size={22} />
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Delivered",
                value: statusCounts.DELIVERED || 0,
                color: "bg-emerald-400",
                text: "text-emerald-300",
              },
              {
                label: "In Transit",
                value:
                  (statusCounts.IN_TRANSIT || 0) +
                  (statusCounts.SHIPPED || 0),
                color: "bg-cyan-400",
                text: "text-cyan-300",
              },
              {
                label: "Out for Delivery",
                value: statusCounts.OUT_FOR_DELIVERY || 0,
                color: "bg-violet-400",
                text: "text-violet-300",
              },
              {
                label: "Pending",
                value: statusCounts.PENDING || 0,
                color: "bg-amber-400",
                text: "text-amber-300",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/[0.06] bg-[#0b1628] p-4"
              >
                <div className={`mb-3 h-1.5 w-8 rounded-full ${item.color}`} />
                <p className={`text-2xl font-black ${item.text}`}>
                  {loading ? "..." : item.value}
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-white/[0.06] bg-[#0b1628] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-white">
                  Shipment management
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Review and update platform shipments.
                </p>
              </div>
              <Link
                to="/admin/shipments"
                className="inline-flex items-center gap-2 text-xs font-bold text-cyan-300 hover:text-cyan-200"
              >
                Open <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#111d30] p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
            Administration
          </p>
          <h2 className="mt-2 text-xl font-bold text-white">
            Quick Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Jump directly to important platform areas.
          </p>

          <div className="mt-5 space-y-3">
            {[
              {
                title: "Manage Users",
                desc: "View registered customers",
                icon: Users,
                link: "/admin/users",
                color: "text-cyan-300",
              },
              {
                title: "All Shipments",
                desc: "Monitor delivery operations",
                icon: Package,
                link: "/admin/shipments",
                color: "text-violet-300",
              },
              {
                title: "Courier Management",
                desc: "Open courier administration",
                icon: Truck,
                link: "/admin/couriers",
                color: "text-amber-300",
              },
              {
                title: "Platform Analytics",
                desc: "Review available analytics",
                icon: Activity,
                link: "/admin/analytics",
                color: "text-emerald-300",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={item.link}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0b1628] p-3 transition hover:border-cyan-400/30 hover:bg-[#13243a]"
                >
                  <div className="rounded-lg bg-white/[0.05] p-2.5">
                    <Icon size={19} className={item.color} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.desc}
                    </p>
                  </div>
                  <ArrowUpRight size={17} className="text-slate-500" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* RECENT SHIPMENTS */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111d30]">
        <div className="flex flex-col justify-between gap-3 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
              Live Operations
            </p>
            <h2 className="mt-2 text-xl font-bold text-white">
              Recent Shipments
            </h2>
          </div>
          <Link
            to="/admin/shipments"
            className="inline-flex items-center gap-2 text-sm font-bold text-cyan-300 hover:text-cyan-200"
          >
            View all shipments <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">
            Loading shipment records...
          </div>
        ) : shipments.length === 0 ? (
          <div className="p-10 text-center">
            <Package size={30} className="mx-auto text-slate-600" />
            <p className="mt-3 font-semibold text-slate-300">
              No recent shipment records
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Shipment records will appear here when available.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-[#0b1628] text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Tracking ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Route</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {shipments.slice(0, 8).map((shipment, index) => (
                  <tr
                    key={shipment.id || shipment.trackingNumber || index}
                    className="transition hover:bg-white/[0.025]"
                  >
                    <td className="px-6 py-4">
                      <p className="font-mono text-xs font-bold text-cyan-300">
                        {shipment.trackingNumber ||
                          shipment.trackingId ||
                          shipment.id ||
                          "—"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-white">
                        {shipment.senderName ||
                          shipment.user?.name ||
                          shipment.customer?.name ||
                          "Customer"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {shipment.user?.email ||
                          shipment.customer?.email ||
                          ""}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-xs text-slate-300">
                        <MapPin size={13} className="text-cyan-300" />
                        {shipment.pickupCity || shipment.fromCity || "—"}
                        <ArrowRight size={12} className="text-slate-600" />
                        {shipment.deliveryCity || shipment.toCity || "—"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-white">
                      {money(
                        shipment.amount ??
                          shipment.price ??
                          shipment.totalAmount
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(
                          shipment.status
                        )}`}
                      >
                        {formatStatus(shipment.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* SYSTEM FOOTER */}
      <section className="flex flex-col gap-3 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-400/10 p-2.5 text-emerald-300">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="text-sm font-bold text-white">
              Admin workspace
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Platform data is loaded from your connected API.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
          <CheckCircle2 size={15} />
          Dashboard connected
        </div>
      </section>
    </div>
  );
}
