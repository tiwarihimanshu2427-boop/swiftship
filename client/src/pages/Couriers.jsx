
import { useEffect, useMemo, useState } from "react";
import {
  Truck,
  Package,
  CheckCircle2,
  Clock3,
  Search,
  AlertCircle,
  RefreshCw,
  Building2,
} from "lucide-react";

import { getMyShipments } from "../services/api";

const statusLabel = (status = "") => status.replaceAll("_", " ");

export default function Couriers() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadShipments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyShipments();
      const list = response.shipments || [];

      if (!Array.isArray(list)) {
        throw new Error("Invalid shipment data received.");
      }

      setShipments(list);
    } catch (err) {
      setError(err.message || "Unable to load courier information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShipments();
  }, []);

  const assignedShipments = useMemo(
    () => shipments.filter((item) => item.courier),
    [shipments]
  );

  const courierGroups = useMemo(() => {
    const groups = {};

    assignedShipments.forEach((shipment) => {
      const name = shipment.courier.trim();
      if (!groups[name]) {
        groups[name] = [];
      }
      groups[name].push(shipment);
    });

    return Object.entries(groups).map(([name, items]) => ({
      name,
      total: items.length,
      delivered: items.filter((item) => item.status === "DELIVERED").length,
      active: items.filter(
        (item) =>
          !["DELIVERED", "CANCELLED"].includes(item.status)
      ).length,
      shipments: items,
    }));
  }, [assignedShipments]);

  const filteredGroups = courierGroups.filter((courier) =>
    courier.name.toLowerCase().includes(search.toLowerCase())
  );

  const deliveredCount = assignedShipments.filter(
    (item) => item.status === "DELIVERED"
  ).length;

  const unassignedCount = shipments.filter(
    (item) => !item.courier
  ).length;

  return (
    <div className="space-y-7 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold text-orange-400">
            DELIVERY NETWORK
          </p>
          <h1 className="text-3xl font-bold">Courier Partners</h1>
          <p className="mt-2 text-gray-400">
            View courier assignments from your actual shipments.
          </p>
        </div>

        <button
          onClick={loadShipments}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-gray-700 px-4 py-3 text-sm text-white hover:border-orange-400 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">
          <AlertCircle size={20} />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Your Shipments"
          value={loading ? "..." : shipments.length}
          subtitle="Total recorded shipments"
          icon={<Package size={22} />}
        />
        <StatCard
          title="Assigned Shipments"
          value={loading ? "..." : assignedShipments.length}
          subtitle="With a courier recorded"
          icon={<Truck size={22} />}
        />
        <StatCard
          title="Delivered"
          value={loading ? "..." : deliveredCount}
          subtitle="Assigned shipments delivered"
          icon={<CheckCircle2 size={22} />}
        />
        <StatCard
          title="Unassigned"
          value={loading ? "..." : unassignedCount}
          subtitle="Awaiting courier assignment"
          icon={<Clock3 size={22} />}
        />
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#101c2e] p-5 md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Assigned Courier Partners</h2>
            <p className="mt-1 text-sm text-slate-400">
              Partners are listed only when recorded against your shipments.
            </p>
          </div>
          <Building2 className="text-orange-400" size={25} />
        </div>

        <div className="relative mb-6">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search courier partner..."
            className="w-full rounded-xl border border-white/10 bg-[#172438] py-3 pl-11 pr-4 text-white outline-none focus:border-orange-400"
          />
        </div>

        {loading ? (
          <p className="py-10 text-center text-slate-400">
            Loading courier information...
          </p>
        ) : filteredGroups.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 py-12 text-center">
            <Truck className="mx-auto mb-4 text-orange-400" size={38} />
            <h3 className="font-semibold text-white">
              No assigned courier partners
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              {search
                ? "No courier matches your search."
                : "Courier details will appear here when assigned to your shipments."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase text-slate-500">
                  <th className="px-4 py-4">Courier Partner</th>
                  <th className="px-4 py-4">Shipments</th>
                  <th className="px-4 py-4">Delivered</th>
                  <th className="px-4 py-4">Active</th>
                </tr>
              </thead>
              <tbody>
                {filteredGroups.map((courier) => (
                  <tr
                    key={courier.name}
                    className="border-b border-white/[0.05] hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-5 font-semibold text-white">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-400">
                          <Truck size={19} />
                        </span>
                        {courier.name}
                      </div>
                    </td>
                    <td className="px-4 py-5">{courier.total}</td>
                    <td className="px-4 py-5 text-green-400">
                      {courier.delivered}
                    </td>
                    <td className="px-4 py-5 text-orange-400">
                      {courier.active}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-orange-500/20 bg-orange-500/5 p-5">
        <div className="flex gap-3">
          <AlertCircle className="shrink-0 text-orange-400" size={21} />
          <div>
            <h3 className="font-semibold text-white">
              Courier API integration pending
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              External courier booking, live rates, pickup scheduling and
              real-time partner tracking require courier API credentials and
              backend integration. This page currently displays recorded
              shipment assignments only.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#101c2e] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <span className="text-orange-400">{icon}</span>
      </div>
      <h2 className="mt-5 text-3xl font-bold">{value}</h2>
      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}
