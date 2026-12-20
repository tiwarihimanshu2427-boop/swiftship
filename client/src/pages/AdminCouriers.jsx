
import { useEffect, useMemo, useState } from "react";
import {
  Truck,
  Package,
  RefreshCw,
  CheckCircle2,
  Clock3,
  Search,
  AlertCircle,
  MapPin,
  Activity,
} from "lucide-react";

import { getAdminShipments } from "../services/api";

export default function AdminCouriers() {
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
      setError(err.message || "Unable to load courier data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // GROUP SHIPMENTS BY COURIER
  const couriers = useMemo(() => {
    const map = {};

    shipments.forEach((shipment) => {
      const name = shipment.courier?.trim() || "Not Assigned";

      if (!map[name]) {
        map[name] = {
          name,
          total: 0,
          delivered: 0,
          pending: 0,
          processing: 0,
          inTransit: 0,
          cancelled: 0,
        };
      }

      const courier = map[name];

      courier.total++;

      switch (shipment.status) {
        case "DELIVERED":
          courier.delivered++;
          break;

        case "PENDING":
          courier.pending++;
          break;

        case "CONFIRMED":
        case "PROCESSING":
          courier.processing++;
          break;

        case "SHIPPED":
        case "OUT_FOR_DELIVERY":
          courier.inTransit++;
          break;

        case "CANCELLED":
          courier.cancelled++;
          break;

        default:
          break;
      }
    });

    return Object.values(map).filter(
      (courier) => courier.name !== "Not Assigned"
    );
  }, [shipments]);

  // SEARCH
  const filteredCouriers = couriers.filter((courier) =>
    courier.name.toLowerCase().includes(search.toLowerCase())
  );

  // SUMMARY
  const unassigned = shipments.filter(
    (shipment) => !shipment.courier?.trim()
  ).length;

  const totalAssigned = shipments.length - unassigned;

  const totalDelivered = shipments.filter(
    (shipment) =>
      shipment.courier?.trim() && shipment.status === "DELIVERED"
  ).length;

  const deliveryRate = totalAssigned
    ? Math.round((totalDelivered / totalAssigned) * 100)
    : 0;

  const stats = [
    {
      title: "Courier Partners",
      value: couriers.length,
      subtitle: "Found in shipment records",
      icon: Truck,
      color: "cyan",
    },
    {
      title: "Assigned Shipments",
      value: totalAssigned,
      subtitle: "Shipments with courier assigned",
      icon: Package,
      color: "blue",
    },
    {
      title: "Delivered Shipments",
      value: totalDelivered,
      subtitle: "Successfully delivered",
      icon: CheckCircle2,
      color: "emerald",
    },
    {
      title: "Unassigned Shipments",
      value: unassigned,
      subtitle: "Awaiting courier assignment",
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
            Logistics Network
          </div>

          <h1 className="text-2xl font-black sm:text-3xl">
            Courier Partners
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Review courier activity and shipment performance.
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

                  <h2 className="mt-3 text-3xl font-black">
                    {loading ? "—" : stat.value}
                  </h2>

                  <p className="mt-2 text-[11px] text-slate-500">
                    {stat.subtitle}
                  </p>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border ${colors[stat.color]}`}
                >
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* PERFORMANCE OVERVIEW */}
      <div className="grid gap-5 lg:grid-cols-3">

        <div className="rounded-2xl border border-white/[0.07] bg-[#101c2e] p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold">
                Delivery Performance
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Delivered shipments against assigned shipments
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
              <Activity size={22} />
            </div>
          </div>

          <div className="mt-7 flex items-end justify-between gap-4">
            <div>
              <h3 className="text-5xl font-black">
                {loading ? "—" : `${deliveryRate}%`}
              </h3>

              <p className="mt-2 text-xs text-slate-500">
                Recorded delivery rate
              </p>
            </div>

            <span className="text-xs text-slate-400">
              {loading
                ? "Loading..."
                : `${totalDelivered} / ${totalAssigned} delivered`}
            </span>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#0b1525]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-500"
              style={{
                width: loading ? "0%" : `${deliveryRate}%`,
              }}
            />
          </div>

          <p className="mt-3 text-[11px] text-slate-500">
            Calculated from current shipment records.
          </p>
        </div>

        <div className="rounded-2xl border border-orange-400/15 bg-gradient-to-br from-[#292318] to-[#101c2e] p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-400/10 text-orange-400">
            <Clock3 size={22} />
          </div>

          <h3 className="mt-5 text-lg font-bold">
            Courier Assignment
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Shipments without a courier assignment need operational attention.
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-xs text-slate-400">
              Awaiting assignment
            </span>

            <span className="text-2xl font-black text-orange-400">
              {loading ? "—" : unassigned}
            </span>
          </div>
        </div>

      </div>

      {/* COURIER TABLE */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101c2e]">

        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold">
              Courier Performance
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Performance grouped by assigned courier
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b1525] px-4 py-3 sm:w-72">
            <Search size={17} className="text-slate-500" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courier..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#0b1525]">
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Courier Partner</th>
                <th className="px-5 py-4">Total</th>
                <th className="px-5 py-4">Delivered</th>
                <th className="px-5 py-4">In Transit</th>
                <th className="px-5 py-4">Pending</th>
                <th className="px-5 py-4">Cancelled</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.05]">

              {loading && (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <RefreshCw
                      size={24}
                      className="mx-auto mb-3 animate-spin text-cyan-400"
                    />

                    <p className="text-sm text-slate-400">
                      Loading courier performance...
                    </p>
                  </td>
                </tr>
              )}

              {!loading &&
                !error &&
                filteredCouriers.map((courier) => (
                  <tr
                    key={courier.name}
                    className="transition hover:bg-cyan-400/[0.025]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/10 text-cyan-400">
                          <Truck size={19} />
                        </div>

                        <div>
                          <p className="text-sm font-bold text-white">
                            {courier.name}
                          </p>

                          <p className="mt-1 text-[10px] text-slate-500">
                            Shipment partner
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm font-bold">
                      {courier.total}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold text-emerald-400">
                      {courier.delivered}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold text-blue-400">
                      {courier.inTransit}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold text-orange-400">
                      {courier.pending + courier.processing}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold text-rose-400">
                      {courier.cancelled}
                    </td>
                  </tr>
                ))}

              {!loading && !error && filteredCouriers.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <Truck
                      size={28}
                      className="mx-auto mb-3 text-slate-600"
                    />

                    <p className="font-semibold text-slate-300">
                      No courier records found
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Courier partners appear here when assigned to shipments.
                    </p>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* INFORMATION */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-400/10 bg-blue-400/[0.05] p-4">
        <MapPin
          size={18}
          className="mt-0.5 shrink-0 text-blue-400"
        />

        <p className="text-xs leading-6 text-slate-400">
          Courier statistics are calculated from existing shipment records.
          External courier API integration and independent courier management
          are not configured yet.
        </p>
      </div>

    </div>
  );
}
