
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Plus,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Clock3,
  CheckCircle2,
  Truck,
  Search,
  RefreshCw,
  Box,
  Wallet,
  CircleHelp,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { getMyShipments } from "../services/api";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getStatusStyle = (status = "") => {
  const value = status.toUpperCase();

  if (["DELIVERED", "COMPLETED"].includes(value))
    return "bg-emerald-400/10 text-emerald-300 border-emerald-400/20";

  if (["CANCELLED", "FAILED"].includes(value))
    return "bg-rose-400/10 text-rose-300 border-rose-400/20";

  if (["OUT_FOR_DELIVERY", "SHIPPED", "IN_TRANSIT"].includes(value))
    return "bg-orange-400/10 text-orange-300 border-orange-400/20";

  return "bg-amber-400/10 text-amber-300 border-amber-400/20";
};

const formatStatus = (status = "PENDING") =>
  status.replaceAll("_", " ");

export default function Dashboard() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trackingSearch, setTrackingSearch] = useState("");

  const loadShipments = async () => {
    try {
      setError("");
      const response = await getMyShipments();

      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.shipments)
          ? response.shipments
          : Array.isArray(response?.data)
            ? response.data
            : [];

      setShipments(list);
    } catch (err) {
      setError(err.message || "Unable to load your shipments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShipments();
  }, []);

  const stats = useMemo(() => {
    const delivered = shipments.filter((item) =>
      ["DELIVERED", "COMPLETED"].includes(
        (item.status || "").toUpperCase()
      )
    ).length;

    const cancelled = shipments.filter((item) =>
      ["CANCELLED", "FAILED"].includes(
        (item.status || "").toUpperCase()
      )
    ).length;

    const active = shipments.filter((item) =>
      [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "IN_TRANSIT",
        "OUT_FOR_DELIVERY",
      ].includes((item.status || "PENDING").toUpperCase())
    ).length;

    const totalSpent = shipments.reduce(
      (sum, item) =>
        sum + Number(item.amount ?? item.price ?? item.totalAmount ?? 0),
      0
    );

    return {
      total: shipments.length,
      delivered,
      active,
      cancelled,
      totalSpent,
    };
  }, [shipments]);

  const filteredShipments = useMemo(() => {
    const query = trackingSearch.trim().toLowerCase();
    if (!query) return shipments;

    return shipments.filter((item) =>
      String(item.trackingNumber || item.trackingId || "")
        .toLowerCase()
        .includes(query)
    );
  }, [shipments, trackingSearch]);

  const recentShipments = filteredShipments.slice(0, 5);

  return (
    <div className="space-y-7 text-white">
      {/* CUSTOMER WELCOME */}
      <section className="relative overflow-hidden rounded-[28px] border border-orange-400/20 bg-gradient-to-br from-[#48251e] via-[#291d24] to-[#111827] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full bg-orange-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 h-52 w-52 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-300/20 bg-orange-400/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-orange-300">
              <Sparkles size={13} />
              Your shipping space
            </div>

            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">
              Shipping made
              <span className="block text-orange-400">simple.</span>
            </h1>

            <p className="mt-3 max-w-md text-sm leading-6 text-slate-300">
              Create shipments, compare delivery options and keep track of
              every parcel from one place.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/create-shipment"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-400"
              >
                <Plus size={17} />
                Create Shipment
              </Link>
              <Link
                to="/tracking"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Track a Parcel
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>

          <div className="relative hidden w-full max-w-[260px] items-center justify-center lg:flex">
            <div className="absolute h-48 w-48 rounded-full border border-orange-300/10" />
            <div className="absolute h-36 w-36 rounded-full border border-orange-300/15" />
            <div className="relative flex h-28 w-28 items-center justify-center rounded-[30px] border border-orange-300/20 bg-orange-400/10 shadow-2xl shadow-orange-950/30">
              <Package size={53} strokeWidth={1.4} className="text-orange-300" />
            </div>
            <div className="absolute right-1 top-5 rounded-xl border border-white/10 bg-[#182333] p-3 shadow-xl">
              <Truck size={20} className="text-orange-300" />
            </div>
            <div className="absolute bottom-4 left-1 rounded-xl border border-white/10 bg-[#182333] p-3 shadow-xl">
              <MapPin size={20} className="text-emerald-300" />
            </div>
          </div>
        </div>
      </section>

      {/* TRACKING SEARCH */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#111d30] p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-orange-400/10 p-3 text-orange-300">
            <Search size={20} />
          </div>
          <div>
            <h2 className="font-bold text-white">Find your shipment</h2>
            <p className="mt-1 text-xs text-slate-500">
              Search your shipment using its tracking number.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-white/10 bg-[#0b1628] px-4 focus-within:border-orange-400/50">
            <Package size={18} className="shrink-0 text-orange-300" />
            <input
              value={trackingSearch}
              onChange={(event) => setTrackingSearch(event.target.value)}
              placeholder="Enter tracking number..."
              className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
            />
          </div>
          <Link
            to="/tracking"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-400"
          >
            Open Tracking
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-300">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button
            onClick={loadShipments}
            className="ml-auto font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* CUSTOMER STATS */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-300">
              Your activity
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Shipment Summary
            </h2>
          </div>
          <button
            onClick={loadShipments}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-orange-400/30 hover:text-orange-300 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Shipments",
              value: stats.total,
              icon: Package,
              color: "text-orange-300",
              bg: "bg-orange-400/10",
            },
            {
              label: "In Progress",
              value: stats.active,
              icon: Truck,
              color: "text-cyan-300",
              bg: "bg-cyan-400/10",
            },
            {
              label: "Delivered",
              value: stats.delivered,
              icon: CheckCircle2,
              color: "text-emerald-300",
              bg: "bg-emerald-400/10",
            },
            {
              label: "Shipment Spend",
              value: money(stats.totalSpent),
              icon: Wallet,
              color: "text-violet-300",
              bg: "bg-violet-400/10",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-white/[0.07] bg-[#111d30] p-5 transition hover:border-orange-400/25"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${item.bg}`}>
                    <Icon size={20} className={item.color} />
                  </div>
                  <ArrowUpRight size={17} className="text-slate-600" />
                </div>
                <p className="mt-5 text-sm text-slate-400">{item.label}</p>
                <h3 className="mt-1 break-words text-2xl font-black text-white">
                  {loading ? "..." : item.value}
                </h3>
              </div>
            );
          })}
        </div>
      </section>

      {/* RECENT SHIPMENTS */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111d30]">
        <div className="flex flex-col justify-between gap-3 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-300">
              Your parcels
            </p>
            <h2 className="mt-2 text-xl font-bold text-white">
              Recent Shipments
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Keep an eye on your latest deliveries.
            </p>
          </div>
          <Link
            to="/shipments"
            className="inline-flex items-center gap-2 text-sm font-bold text-orange-300 hover:text-orange-200"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">
            Loading your shipments...
          </div>
        ) : recentShipments.length === 0 ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-400/10 text-orange-300">
              <Box size={27} />
            </div>
            <h3 className="mt-4 font-bold text-white">
              {trackingSearch ? "No matching shipment" : "No shipments yet"}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              {trackingSearch
                ? "Try another tracking number or clear your search."
                : "Your shipment activity will appear here after you create your first shipment."}
            </p>
            {!trackingSearch && (
              <Link
                to="/create-shipment"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-400"
              >
                <Plus size={16} />
                Create your first shipment
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {recentShipments.map((shipment, index) => (
              <div
                key={shipment.id || shipment.trackingNumber || index}
                className="flex flex-col gap-4 p-5 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="rounded-xl bg-orange-400/10 p-3 text-orange-300">
                    <Package size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="break-all font-mono text-xs font-bold text-orange-300">
                      {shipment.trackingNumber ||
                        shipment.trackingId ||
                        "Tracking number unavailable"}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-300">
                      <span>
                        {shipment.pickupCity || shipment.fromCity || "Pickup"}
                      </span>
                      <ArrowRight size={13} className="text-slate-600" />
                      <span>
                        {shipment.deliveryCity || shipment.toCity || "Delivery"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {shipment.courierName ||
                        shipment.courier ||
                        "Courier not assigned"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                  <div className="sm:text-right">
                    <p className="text-sm font-bold text-white">
                      {money(
                        shipment.amount ??
                          shipment.price ??
                          shipment.totalAmount
                      )}
                    </p>
                    <span
                      className={`mt-2 inline-flex rounded-full border px-3 py-1 text-[10px] font-bold ${getStatusStyle(
                        shipment.status
                      )}`}
                    >
                      {formatStatus(shipment.status)}
                    </span>
                  </div>
                  <Link
                    to={`/shipments/${shipment.id}`}
                    className="rounded-lg border border-white/10 p-2.5 text-slate-300 transition hover:border-orange-400/30 hover:text-orange-300"
                    aria-label="View shipment details"
                  >
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CUSTOMER SHORTCUTS */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            title: "Create a Shipment",
            desc: "Send a parcel to a new destination.",
            icon: Plus,
            link: "/create-shipment",
          },
          {
            title: "My Shipments",
            desc: "View all your parcel records.",
            icon: Package,
            link: "/shipments",
          },
          {
            title: "Need Help?",
            desc: "Find support for your deliveries.",
            icon: CircleHelp,
            link: "/settings",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              to={item.link}
              className="group flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#111d30] p-5 transition hover:-translate-y-1 hover:border-orange-400/30"
            >
              <div className="rounded-xl bg-orange-400/10 p-3 text-orange-300 transition group-hover:bg-orange-400/20">
                <Icon size={21} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-white">{item.title}</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {item.desc}
                </p>
              </div>
              <ArrowRight
                size={17}
                className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-orange-300"
              />
            </Link>
          );
        })}
      </section>
    </div>
  );
}
