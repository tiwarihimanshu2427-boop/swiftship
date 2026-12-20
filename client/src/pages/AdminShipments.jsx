
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Package,
  Truck,
  CheckCircle2,
  Clock3,
  AlertCircle,
  MapPin,
  ArrowRight,
  Save,
  Check,
} from "lucide-react";

import {
  getAdminShipments,
  updateAdminShipmentStatus,
  assignAdminShipmentCourier,
} from "../services/api";

const statuses = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

const courierPartners = [
  "Delhivery",
  "Blue Dart",
  "DTDC",
  "Xpressbees",
  "Ecom Express",
  "India Post",
  "Shadowfax",
  "Ekart",
];

const pretty = (value = "") =>
  String(value)
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const statusStyle = (status) => {
  switch (status) {
    case "DELIVERED":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
    case "CANCELLED":
      return "border-rose-400/20 bg-rose-400/10 text-rose-300";
    case "OUT_FOR_DELIVERY":
      return "border-orange-400/20 bg-orange-400/10 text-orange-300";
    case "SHIPPED":
      return "border-blue-400/20 bg-blue-400/10 text-blue-300";
    case "PROCESSING":
      return "border-violet-400/20 bg-violet-400/10 text-violet-300";
    default:
      return "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";
  }
};

export default function AdminShipments() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  const [selected, setSelected] = useState({});
  const [saving, setSaving] = useState("");

  const [selectedCouriers, setSelectedCouriers] = useState({});
  const [savingCourier, setSavingCourier] = useState("");

  // LOAD SHIPMENTS
  const loadShipments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminShipments();

      setShipments(
        Array.isArray(response.shipments) ? response.shipments : []
      );

      setSelected({});
      setSelectedCouriers({});
    } catch (err) {
      setError(err.message || "Unable to load shipments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShipments();
  }, []);

  // SEARCH
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return shipments;

    return shipments.filter((shipment) =>
      [
        shipment.trackingNumber,
        shipment.customerName,
        shipment.customerEmail,
        shipment.pickupCity,
        shipment.deliveryCity,
        shipment.courier,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [shipments, search]);

  // STATUS COUNT
  const countStatus = (status) =>
    shipments.filter((item) => item.status === status).length;

  // UPDATE STATUS
  const saveStatus = async (shipment) => {
    const status = selected[shipment.id];

    if (!status || status === shipment.status) return;

    try {
      setSaving(shipment.id);
      setError("");
      setSuccess("");

      await updateAdminShipmentStatus(shipment.id, status);

      setSuccess(
        `Shipment ${shipment.trackingNumber} status updated successfully.`
      );

      await loadShipments();
    } catch (err) {
      setError(err.message || "Unable to update shipment status.");
    } finally {
      setSaving("");
    }
  };

  // ASSIGN COURIER
  const saveCourier = async (shipment) => {
    const courier =
      selectedCouriers[shipment.id] ?? shipment.courier ?? "";

    if (courier === (shipment.courier || "")) return;

    try {
      setSavingCourier(shipment.id);
      setError("");
      setSuccess("");

      await assignAdminShipmentCourier(
        shipment.id,
        courier || null
      );

      setSuccess(
        courier
          ? `${courier} assigned to ${shipment.trackingNumber}.`
          : `Courier removed from ${shipment.trackingNumber}.`
      );

      await loadShipments();
    } catch (err) {
      setError(err.message || "Unable to assign courier partner.");
    } finally {
      setSavingCourier("");
    }
  };

  // DASHBOARD STATS
  const stats = [
    {
      label: "Total Shipments",
      value: shipments.length,
      icon: Package,
      color: "cyan",
    },
    {
      label: "In Transit",
      value:
        countStatus("SHIPPED") +
        countStatus("OUT_FOR_DELIVERY"),
      icon: Truck,
      color: "blue",
    },
    {
      label: "Delivered",
      value: countStatus("DELIVERED"),
      icon: CheckCircle2,
      color: "emerald",
    },
    {
      label: "Pending",
      value: countStatus("PENDING"),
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
            <Truck size={15} />
            Logistics Operations
          </div>

          <h1 className="text-2xl font-black sm:text-3xl">
            Shipment Management
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor, search, assign courier partners and control shipments.
          </p>
        </div>

        <button
          type="button"
          onClick={loadShipments}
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

      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.07] bg-[#101c2e] p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">
                    {stat.label}
                  </p>
                  <h2 className="mt-3 text-3xl font-black">
                    {stat.value}
                  </h2>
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

      {/* NOTIFICATIONS */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-300">
          <AlertCircle size={18} />
          {error}
          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
          <Check size={18} />
          {success}
          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* SEARCH AND TABLE */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101c2e]">

        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold">
              All Shipments
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Platform-wide shipment records
            </p>
          </div>

          <div className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#0b1525] px-4 py-3 lg:max-w-md">
            <Search size={18} className="shrink-0 text-slate-500" />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tracking, customer or city..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-xs text-cyan-400"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1250px] text-left">

            <thead className="bg-[#0b1525]">
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Tracking Details</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Shipping Route</th>
                <th className="px-5 py-4">Courier Partner</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Update Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.05]">

              {loading && (
                <tr>
                  <td colSpan="7" className="px-5 py-16 text-center">
                    <RefreshCw
                      size={25}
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
                filtered.map((shipment) => (
                  <tr
                    key={shipment.id}
                    className="transition hover:bg-cyan-400/[0.025]"
                  >
                    {/* TRACKING */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-cyan-300">
                        {shipment.trackingNumber || "—"}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        ID: {shipment.id}
                      </p>
                    </td>

                    {/* CUSTOMER */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-white">
                        {shipment.customerName || "Unknown"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {shipment.customerEmail || "—"}
                      </p>
                    </td>

                    {/* ROUTE */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin
                          size={14}
                          className="text-cyan-400"
                        />
                        <span className="text-slate-300">
                          {shipment.pickupCity || "—"}
                        </span>
                        <ArrowRight
                          size={13}
                          className="text-slate-600"
                        />
                        <span className="text-slate-300">
                          {shipment.deliveryCity || "—"}
                        </span>
                      </div>
                    </td>

                    {/* COURIER ASSIGNMENT */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={
                            selectedCouriers[shipment.id] ??
                            shipment.courier ??
                            ""
                          }
                          onChange={(e) =>
                            setSelectedCouriers((old) => ({
                              ...old,
                              [shipment.id]: e.target.value,
                            }))
                          }
                          disabled={savingCourier === shipment.id}
                          className="max-w-[145px] rounded-lg border border-white/10 bg-[#0b1525] p-2 text-xs text-white outline-none focus:border-cyan-400"
                        >
                          <option value="">Not assigned</option>

                          {courierPartners.map((partner) => (
                            <option key={partner} value={partner}>
                              {partner}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => saveCourier(shipment)}
                          disabled={
                            savingCourier === shipment.id ||
                            (selectedCouriers[shipment.id] ??
                              shipment.courier ??
                              "") === (shipment.courier || "")
                          }
                          className="rounded-lg bg-cyan-400 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          {savingCourier === shipment.id
                            ? "Saving..."
                            : "Assign"}
                        </button>
                      </div>

                      <p className="mt-2 text-[10px] text-slate-400">
                        {shipment.courier
                          ? `Assigned: ${shipment.courier}`
                          : "Not assigned"}
                      </p>
                    </td>

                    {/* AMOUNT */}
                    <td className="px-5 py-4 text-sm font-bold text-white">
                      ₹
                      {Number(shipment.amount || 0).toLocaleString(
                        "en-IN"
                      )}
                    </td>

                    {/* STATUS */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-bold ${statusStyle(
                          shipment.status
                        )}`}
                      >
                        {pretty(shipment.status)}
                      </span>
                    </td>

                    {/* UPDATE STATUS */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={
                            selected[shipment.id] ?? shipment.status
                          }
                          onChange={(e) =>
                            setSelected((old) => ({
                              ...old,
                              [shipment.id]: e.target.value,
                            }))
                          }
                          disabled={saving === shipment.id}
                          className="max-w-[155px] rounded-lg border border-white/10 bg-[#0b1525] p-2 text-xs text-white outline-none focus:border-cyan-400"
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {pretty(status)}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => saveStatus(shipment)}
                          disabled={
                            !selected[shipment.id] ||
                            selected[shipment.id] === shipment.status ||
                            saving === shipment.id
                          }
                          className="flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3 py-2 text-xs font-black text-[#08111e] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          {saving === shipment.id ? (
                            <RefreshCw
                              size={13}
                              className="animate-spin"
                            />
                          ) : (
                            <Save size={13} />
                          )}
                          Save
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

              {!loading && !error && filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-16 text-center">
                    <Package
                      size={30}
                      className="mx-auto mb-3 text-slate-600"
                    />
                    <p className="font-semibold text-slate-300">
                      No shipments found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try another tracking number, customer or city.
                    </p>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        {/* FOOTER */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] px-5 py-4">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-bold text-white">
              {loading ? 0 : filtered.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-white">
              {shipments.length}
            </span>{" "}
            shipments
          </p>

          <span className="text-xs font-semibold text-cyan-400">
            SwiftShip Operations
          </span>
        </div>

      </div>
    </div>
  );
}
