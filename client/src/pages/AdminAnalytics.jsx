
import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Package,
  Users,
  IndianRupee,
  RefreshCw,
  TrendingUp,
  CheckCircle2,
  Clock3,
  Truck,
  XCircle,
  Activity,
  AlertCircle,
} from "lucide-react";

import {
  getAdminDashboard,
  getAdminShipments,
} from "../services/api";

export default function AdminAnalytics() {
  const [dashboard, setDashboard] = useState({});
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardResponse, shipmentResponse] = await Promise.all([
        getAdminDashboard(),
        getAdminShipments(),
      ]);

      setDashboard(dashboardResponse.data || dashboardResponse);

      setShipments(
        Array.isArray(shipmentResponse.shipments)
          ? shipmentResponse.shipments
          : []
      );
    } catch (err) {
      setError(err.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const analytics = useMemo(() => {
    const statusCounts = {};

    shipments.forEach((shipment) => {
      const status = shipment.status || "UNKNOWN";

      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    const delivered = statusCounts.DELIVERED || 0;
    const cancelled = statusCounts.CANCELLED || 0;

    const pending = statusCounts.PENDING || 0;
    const processing =
      (statusCounts.PROCESSING || 0) +
      (statusCounts.CONFIRMED || 0);

    const inTransit =
      (statusCounts.SHIPPED || 0) +
      (statusCounts.OUT_FOR_DELIVERY || 0);

    const totalAmount = shipments.reduce(
      (sum, shipment) => sum + (Number(shipment.amount) || 0),
      0
    );

    const active = shipments.length - delivered - cancelled;

    const deliveryRate = shipments.length
      ? Math.round((delivered / shipments.length) * 100)
      : 0;

    return {
      statusCounts,
      delivered,
      cancelled,
      pending,
      processing,
      inTransit,
      active,
      totalAmount,
      deliveryRate,
    };
  }, [shipments]);

  const stats = dashboard.stats || {};

  const users = stats.totalUsers ?? dashboard.totalUsers ?? 0;

  const totalShipments =
    stats.totalShipments ?? dashboard.totalShipments ?? shipments.length;

  const statusColors = {
    DELIVERED: "bg-emerald-400",
    PENDING: "bg-orange-400",
    CONFIRMED: "bg-blue-400",
    PROCESSING: "bg-indigo-400",
    SHIPPED: "bg-cyan-400",
    OUT_FOR_DELIVERY: "bg-sky-400",
    CANCELLED: "bg-rose-400",
    UNKNOWN: "bg-slate-400",
  };

  const statusTextColors = {
    DELIVERED: "text-emerald-400",
    PENDING: "text-orange-400",
    CONFIRMED: "text-blue-400",
    PROCESSING: "text-indigo-400",
    SHIPPED: "text-cyan-400",
    OUT_FOR_DELIVERY: "text-sky-400",
    CANCELLED: "text-rose-400",
    UNKNOWN: "text-slate-400",
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  const statCards = [
    {
      title: "Total Users",
      value: users,
      subtitle: "Registered platform users",
      icon: Users,
      color: "cyan",
    },
    {
      title: "Total Shipments",
      value: totalShipments,
      subtitle: "Recorded shipments",
      icon: Package,
      color: "blue",
    },
    {
      title: "Shipment Amount",
      value: formatCurrency(analytics.totalAmount),
      subtitle: "Sum of shipment amount fields",
      icon: IndianRupee,
      color: "emerald",
    },
    {
      title: "Active Shipments",
      value: analytics.active,
      subtitle: "Not delivered or cancelled",
      icon: Activity,
      color: "orange",
    },
  ];

  const cardColors = {
    cyan: "border-cyan-400/15 bg-cyan-400/10 text-cyan-400",
    blue: "border-blue-400/15 bg-blue-400/10 text-blue-400",
    emerald: "border-emerald-400/15 bg-emerald-400/10 text-emerald-400",
    orange: "border-orange-400/15 bg-orange-400/10 text-orange-400",
  };

  const statusRows = [
    {
      title: "Pending",
      value: analytics.pending,
      icon: Clock3,
      color: "orange",
    },
    {
      title: "Processing / Confirmed",
      value: analytics.processing,
      icon: Activity,
      color: "blue",
    },
    {
      title: "In Transit",
      value: analytics.inTransit,
      icon: Truck,
      color: "cyan",
    },
    {
      title: "Delivered",
      value: analytics.delivered,
      icon: CheckCircle2,
      color: "emerald",
    },
    {
      title: "Cancelled",
      value: analytics.cancelled,
      icon: XCircle,
      color: "rose",
    },
  ];

  return (
    <div className="space-y-7 text-white">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
            <BarChart3 size={15} />
            Business Intelligence
          </div>

          <h1 className="text-2xl font-black sm:text-3xl">
            Platform Analytics
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor shipment operations and platform performance.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-5 py-3 text-sm font-bold text-cyan-300 transition hover:bg-cyan-400/20 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Analytics
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-300">
          <AlertCircle size={18} />
          <span className="flex-1">{error}</span>

          <button
            type="button"
            onClick={loadData}
            className="font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* MAIN STATISTICS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-white/[0.07] bg-[#101c2e] p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-400">
                    {stat.title}
                  </p>

                  <h2 className="mt-3 text-2xl font-black sm:text-3xl">
                    {loading ? "—" : stat.value}
                  </h2>

                  <p className="mt-2 text-[11px] text-slate-500">
                    {stat.subtitle}
                  </p>
                </div>

                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${cardColors[stat.color]}`}
                >
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* DELIVERY PERFORMANCE */}
      <div className="grid gap-5 lg:grid-cols-3">

        <div className="rounded-2xl border border-white/[0.07] bg-[#101c2e] p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">
                Delivery Performance
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Delivered shipments compared with all shipments
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
              <TrendingUp size={22} />
            </div>
          </div>

          <div className="mt-8 flex items-end justify-between gap-4">
            <div>
              <h3 className="text-5xl font-black">
                {loading ? "—" : `${analytics.deliveryRate}%`}
              </h3>

              <p className="mt-2 text-xs text-slate-500">
                Recorded delivery rate
              </p>
            </div>

            <p className="text-xs text-slate-400">
              {loading
                ? "Loading..."
                : `${analytics.delivered} / ${shipments.length} delivered`}
            </p>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-[#0b1525]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-500"
              style={{
                width: loading ? "0%" : `${analytics.deliveryRate}%`,
              }}
            />
          </div>

          <p className="mt-3 text-[11px] text-slate-500">
            Calculated from the currently loaded shipment records.
          </p>
        </div>

        {/* OPERATIONAL SUMMARY */}
        <div className="rounded-2xl border border-cyan-400/15 bg-gradient-to-br from-[#102b3a] to-[#101c2e] p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
            <Package size={22} />
          </div>

          <h3 className="mt-5 text-lg font-bold">
            Operations Summary
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Current shipment distribution across operational stages.
          </p>

          <div className="mt-5 space-y-4 border-t border-white/10 pt-4">
            <SummaryLine
              title="Pending"
              value={loading ? "—" : analytics.pending}
            />

            <SummaryLine
              title="In Transit"
              value={loading ? "—" : analytics.inTransit}
            />

            <SummaryLine
              title="Delivered"
              value={loading ? "—" : analytics.delivered}
            />
          </div>
        </div>
      </div>

      {/* STATUS BREAKDOWN */}
      <div className="grid gap-5 lg:grid-cols-2">

        <div className="rounded-2xl border border-white/[0.07] bg-[#101c2e] p-6">
          <div className="mb-7 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">
                Shipment Status Breakdown
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Distribution by current shipment status
              </p>
            </div>

            <BarChart3 className="text-cyan-400" size={22} />
          </div>

          {loading ? (
            <p className="text-sm text-slate-400">
              Loading analytics...
            </p>
          ) : Object.keys(analytics.statusCounts).length === 0 ? (
            <p className="text-sm text-slate-500">
              No shipment analytics available.
            </p>
          ) : (
            <div className="space-y-5">
              {Object.entries(analytics.statusCounts).map(
                ([status, count]) => {
                  const percentage = shipments.length
                    ? Math.round((count / shipments.length) * 100)
                    : 0;

                  return (
                    <div key={status}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-slate-300">
                          {status.replaceAll("_", " ")}
                        </span>

                        <span className="text-xs font-bold text-slate-400">
                          {count} ({percentage}%)
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#0b1525]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            statusColors[status] || "bg-slate-400"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}
        </div>

        {/* STATUS SUMMARY */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#101c2e] p-6">
          <h2 className="mb-6 text-lg font-bold">
            Operational Status
          </h2>

          <div className="space-y-3">
            {statusRows.map((item) => {
              const Icon = item.icon;

              const colorClasses = {
                orange: "bg-orange-400/10 text-orange-400",
                blue: "bg-blue-400/10 text-blue-400",
                cyan: "bg-cyan-400/10 text-cyan-400",
                emerald: "bg-emerald-400/10 text-emerald-400",
                rose: "bg-rose-400/10 text-rose-400",
              };

              return (
                <div
                  key={item.title}
                  className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-[#0b1525] p-4"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${colorClasses[item.color]}`}
                    >
                      <Icon size={19} />
                    </div>

                    <span className="text-sm font-semibold text-slate-300">
                      {item.title}
                    </span>
                  </div>

                  <span className="text-lg font-black">
                    {loading ? "—" : item.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* NOTICE */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-400/10 bg-blue-400/[0.05] p-4">
        <AlertCircle
          size={18}
          className="mt-0.5 shrink-0 text-blue-400"
        />

        <p className="text-xs leading-6 text-slate-400">
          Analytics are based on the shipment records returned by the
          current API. Shipment amount is not verified collected revenue.
          Historical trends and date-wise reports require additional
          backend reporting support.
        </p>
      </div>

    </div>
  );
}

function SummaryLine({ title, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-slate-400">{title}</span>
      <span className="text-sm font-bold text-white">{value}</span>
    </div>
  );
}
