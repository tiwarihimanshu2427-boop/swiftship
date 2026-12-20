
import { useEffect, useMemo, useState } from "react";
import {
  IndianRupee,
  Package,
  RefreshCw,
  Search,
  AlertCircle,
  ReceiptText,
  Wallet,
  CircleCheck,
  Clock3,
  Ban,
  Activity,
} from "lucide-react";

import { getAdminShipments } from "../services/api";

export default function AdminTransactions() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminShipments();

      setShipments(
        Array.isArray(response.shipments) ? response.shipments : []
      );
    } catch (err) {
      setError(err.message || "Unable to load shipment values.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  const summary = useMemo(() => {
    const totalValue = shipments.reduce(
      (sum, shipment) => sum + (Number(shipment.amount) || 0),
      0
    );

    const delivered = shipments.filter(
      (shipment) => shipment.status === "DELIVERED"
    ).length;

    const cancelled = shipments.filter(
      (shipment) => shipment.status === "CANCELLED"
    ).length;

    const active = shipments.filter(
      (shipment) =>
        !["DELIVERED", "CANCELLED"].includes(shipment.status)
    ).length;

    return {
      totalValue,
      delivered,
      cancelled,
      active,
    };
  }, [shipments]);

  const filteredShipments = shipments.filter((shipment) => {
    const query = search.toLowerCase();

    return (
      shipment.trackingNumber?.toLowerCase().includes(query) ||
      shipment.customerName?.toLowerCase().includes(query) ||
      shipment.customerEmail?.toLowerCase().includes(query) ||
      shipment.courier?.toLowerCase().includes(query)
    );
  });

  const stats = [
    {
      title: "Recorded Shipment Value",
      value: formatCurrency(summary.totalValue),
      subtitle: "Sum of shipment amount fields",
      icon: IndianRupee,
      color: "cyan",
    },
    {
      title: "Total Shipments",
      value: shipments.length,
      subtitle: "Shipment records available",
      icon: Package,
      color: "blue",
    },
    {
      title: "Delivered",
      value: summary.delivered,
      subtitle: "Successfully delivered",
      icon: CircleCheck,
      color: "emerald",
    },
    {
      title: "Active Shipments",
      value: summary.active,
      subtitle: "Not delivered or cancelled",
      icon: Clock3,
      color: "orange",
    },
  ];

  const colors = {
    cyan: "border-cyan-400/15 bg-cyan-400/10 text-cyan-400",
    blue: "border-blue-400/15 bg-blue-400/10 text-blue-400",
    emerald: "border-emerald-400/15 bg-emerald-400/10 text-emerald-400",
    orange: "border-orange-400/15 bg-orange-400/10 text-orange-400",
  };

  return (
    <div className="space-y-7 text-white">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
            <Activity size={15} />
            Financial Overview
          </div>

          <h1 className="text-2xl font-black sm:text-3xl">
            Transactions & Payments
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Review shipment amounts and operational financial records.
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
          Refresh Data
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

      {/* STATS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-white/[0.07] bg-[#101c2e] p-5"
            >
              <div className="flex items-center justify-between">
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
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${colors[stat.color]}`}
                >
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* FINANCIAL OVERVIEW */}
      <div className="grid gap-5 lg:grid-cols-3">

        <div className="rounded-2xl border border-white/[0.07] bg-[#101c2e] p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold">
                Shipment Value Overview
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Combined amount recorded in shipment records
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
              <Wallet size={22} />
            </div>
          </div>

          <h3 className="mt-8 text-4xl font-black sm:text-5xl">
            {loading ? "—" : formatCurrency(summary.totalValue)}
          </h3>

          <p className="mt-2 text-xs text-slate-500">
            Total recorded shipment amount
          </p>

          <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/[0.07] pt-5">
            <div>
              <p className="text-xs text-slate-500">
                Delivered shipments
              </p>

              <p className="mt-2 text-xl font-bold text-emerald-400">
                {loading ? "—" : summary.delivered}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Cancelled shipments
              </p>

              <p className="mt-2 text-xl font-bold text-rose-400">
                {loading ? "—" : summary.cancelled}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-orange-400/15 bg-gradient-to-br from-[#292318] to-[#101c2e] p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-400/10 text-orange-400">
            <ReceiptText size={22} />
          </div>

          <h3 className="mt-5 text-lg font-bold">
            Payment Integration
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Actual payment collection, refunds, payment status and transaction
            history require a dedicated payment backend.
          </p>

          <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-xs font-semibold text-orange-400">
            <Clock3 size={15} />
            Integration pending
          </div>
        </div>
      </div>

      {/* SHIPMENT RECORDS */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101c2e]">

        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold">
              Shipment Amount Records
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Amounts associated with existing shipments
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b1525] px-4 py-3 sm:w-80">
            <Search size={17} className="text-slate-500" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tracking, customer..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#0b1525]">
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Tracking Number</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Courier</th>
                <th className="px-5 py-4">Shipment Amount</th>
                <th className="px-5 py-4">Shipment Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.05]">

              {loading && (
                <tr>
                  <td colSpan="5" className="px-5 py-14 text-center">
                    <RefreshCw
                      size={24}
                      className="mx-auto mb-3 animate-spin text-cyan-400"
                    />

                    <p className="text-sm text-slate-400">
                      Loading shipment records...
                    </p>
                  </td>
                </tr>
              )}

              {!loading &&
                !error &&
                filteredShipments.map((shipment) => (
                  <tr
                    key={shipment.id || shipment.trackingNumber}
                    className="transition hover:bg-cyan-400/[0.025]"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-cyan-300">
                        {shipment.trackingNumber || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold">
                        {shipment.customerName || "Customer"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {shipment.customerEmail || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {shipment.courier || "Not assigned"}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold">
                      {formatCurrency(shipment.amount)}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={shipment.status} />
                    </td>
                  </tr>
                ))}

              {!loading && !error && filteredShipments.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-5 py-14 text-center">
                    <ReceiptText
                      size={28}
                      className="mx-auto mb-3 text-slate-600"
                    />

                    <p className="font-semibold text-slate-300">
                      No shipment records found
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Try another search or check your shipment records.
                    </p>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* NOTICE */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-400/10 bg-blue-400/[0.05] p-4">
        <AlertCircle
          size={18}
          className="mt-0.5 shrink-0 text-blue-400"
        />

        <p className="text-xs leading-6 text-slate-400">
          The figures on this page represent shipment amount records only.
          They are not verified payments, collected revenue, wallet balances
          or completed financial transactions.
        </p>
      </div>

    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    DELIVERED: "bg-emerald-400/10 text-emerald-400",
    PENDING: "bg-orange-400/10 text-orange-400",
    CONFIRMED: "bg-blue-400/10 text-blue-400",
    PROCESSING: "bg-blue-400/10 text-blue-400",
    SHIPPED: "bg-cyan-400/10 text-cyan-400",
    OUT_FOR_DELIVERY: "bg-cyan-400/10 text-cyan-400",
    CANCELLED: "bg-rose-400/10 text-rose-400",
  };

  return (
    <span
      className={`inline-flex rounded-lg px-3 py-1.5 text-[10px] font-bold ${
        styles[status] || "bg-slate-400/10 text-slate-400"
      }`}
    >
      {(status || "UNKNOWN").replaceAll("_", " ")}
    </span>
  );
}
