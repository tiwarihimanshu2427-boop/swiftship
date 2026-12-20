
import { useState } from "react";
import {
  Search,
  Package,
  MapPin,
  Truck,
  CheckCircle2,
  Clock,
  Phone,
  AlertCircle,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

const statusColors = {
  PENDING: "bg-orange-500/10 text-orange-400",
  CONFIRMED: "bg-blue-500/10 text-blue-400",
  PROCESSING: "bg-purple-500/10 text-purple-400",
  SHIPPED: "bg-cyan-500/10 text-cyan-400",
  OUT_FOR_DELIVERY: "bg-indigo-500/10 text-indigo-400",
  DELIVERED: "bg-green-500/10 text-green-400",
  CANCELLED: "bg-red-500/10 text-red-400",
};

const formatStatus = (status = "") =>
  status.replaceAll("_", " ");

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Not available";

export default function Tracking() {
  const [trackingId, setTrackingId] = useState("");
  const [shipment, setShipment] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTrack = async (event) => {
    event.preventDefault();

    if (!trackingId.trim()) {
      setError("Please enter your tracking number.");
      setShipment(null);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setShipment(null);

      const response = await fetch(
        `${API_URL}/shipments/track/${encodeURIComponent(trackingId.trim())}`
      );

      const data = await response.json();

      if (!response.ok || !data.success || !data.shipment) {
        throw new Error(data.message || "Shipment not found.");
      }

      setShipment(data.shipment);
    } catch (err) {
      setError(err.message || "Unable to track shipment.");
    } finally {
      setLoading(false);
    }
  };

  const events = [...(shipment?.events || [])].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );

  return (
    <div className="space-y-7">
      <div>
        <p className="mb-2 text-sm font-semibold text-orange-400">
          REAL-TIME TRACKING
        </p>
        <h1 className="text-3xl font-bold text-white">
          Track Shipment
        </h1>
        <p className="mt-2 text-gray-400">
          Enter your tracking number to check your parcel status.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
        <h2 className="mb-5 text-lg font-semibold text-white">
          Track Your Package
        </h2>

        <form onSubmit={handleTrack} className="flex flex-col gap-3 sm:flex-row">
          <input
            value={trackingId}
            onChange={(event) => setTrackingId(event.target.value)}
            placeholder="Enter your SwiftShip tracking number"
            className="min-w-0 flex-1 rounded-xl border border-gray-700 bg-[#1f2937] px-4 py-3 text-white outline-none focus:border-orange-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search size={18} />
            {loading ? "Tracking..." : "Track Shipment"}
          </button>
        </form>

        {error && (
          <div className="mt-4 flex items-center gap-2 text-sm text-red-400">
            <AlertCircle size={17} />
            {error}
          </div>
        )}
      </div>

      {loading && (
        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-10 text-center text-gray-400">
          Checking tracking details...
        </div>
      )}

      {shipment && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-gray-400">Tracking Number</p>
                <h2 className="mt-1 break-all text-xl font-bold text-white">
                  {shipment.trackingNumber}
                </h2>
              </div>

              <span
                className={`rounded-full px-4 py-2 text-xs font-bold ${
                  statusColors[shipment.status] || "bg-gray-700 text-white"
                }`}
              >
                {formatStatus(shipment.status)}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <p className="mb-2 text-sm text-gray-500">Courier Partner</p>
                <p className="text-white">{shipment.courier || "Not assigned"}</p>
              </div>

              <div>
                <p className="mb-2 text-sm text-gray-500">Pickup City</p>
                <p className="text-white">{shipment.pickupCity}</p>
              </div>

              <div>
                <p className="mb-2 text-sm text-gray-500">Delivery City</p>
                <p className="text-white">{shipment.deliveryCity}</p>
              </div>

              <div>
                <p className="mb-2 text-sm text-gray-500">Booking Date</p>
                <p className="text-white">{formatDate(shipment.createdAt)}</p>
              </div>

              <div>
                <p className="mb-2 text-sm text-gray-500">Last Updated</p>
                <p className="text-white">{formatDate(shipment.updatedAt)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
            <h2 className="mb-7 text-xl font-semibold text-white">
              Shipment Activity
            </h2>

            {events.length === 0 ? (
              <p className="text-sm text-gray-400">
                No tracking activity has been recorded yet.
              </p>
            ) : (
              <div className="space-y-6">
                {events.map((event, index) => (
                  <div key={event.id || index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/10 text-orange-400">
                        <CheckCircle2 size={21} />
                      </div>
                      {index !== events.length - 1 && (
                        <div className="mt-2 h-8 w-0.5 bg-gray-700" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 border-b border-gray-800 pb-5">
                      <h3 className="font-semibold text-white">
                        {formatStatus(event.status)}
                      </h3>
                      {event.description && (
                        <p className="mt-1 text-sm text-gray-400">
                          {event.description}
                        </p>
                      )}
                      {event.location && (
                        <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                          <MapPin size={13} />
                          {event.location}
                        </p>
                      )}
                      <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                        <Clock size={13} />
                        {formatDate(event.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
              <div className="mb-4 flex items-center gap-3">
                <MapPin className="text-orange-400" />
                <h2 className="font-semibold text-white">Pickup Details</h2>
              </div>
              <p className="text-white">{shipment.pickupCity}</p>
            </div>

            <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
              <div className="mb-4 flex items-center gap-3">
                <Truck className="text-orange-400" />
                <h2 className="font-semibold text-white">Delivery Details</h2>
              </div>
              <p className="text-white">{shipment.deliveryCity}</p>
            </div>
          </div>
        </div>
      )}

      {!shipment && !error && !loading && (
        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-10 text-center">
          <Package size={45} className="mx-auto mb-4 text-orange-400" />
          <h2 className="text-lg font-semibold text-white">
            Track Your Shipment
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Your parcel details will appear here after tracking.
          </p>
        </div>
      )}
    </div>
  );
}
