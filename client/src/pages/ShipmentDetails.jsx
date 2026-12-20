
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  MapPin,
  User,
  Truck,
  CreditCard,
  CalendarDays,
  Phone,
  RefreshCw,
  Clock,
  CheckCircle2,
} from "lucide-react";

import { getShipmentById } from "../services/api";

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

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="mb-2 text-sm text-gray-500">{label}</p>
      <p className="break-words font-medium text-white">
        {value ?? "Not available"}
      </p>
    </div>
  );
}

export default function ShipmentDetails() {
  const { id } = useParams();

  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadShipment = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getShipmentById(id);
      setShipment(response.shipment);
    } catch (err) {
      setError(err.message || "Unable to load shipment details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShipment();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-gray-400">
        <RefreshCw className="mr-3 animate-spin text-orange-400" size={22} />
        Loading shipment details...
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-[#111827] p-8 text-center">
        <Package className="mx-auto mb-4 text-red-400" size={35} />
        <h1 className="text-xl font-bold text-white">
          Shipment Not Found
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          {error || "This shipment could not be found."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={loadShipment}
            className="rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600"
          >
            Try Again
          </button>
          <Link
            to="/shipments"
            className="rounded-xl border border-gray-700 px-5 py-3 text-white"
          >
            Back to Shipments
          </Link>
        </div>
      </div>
    );
  }

  const details = [
    ["Shipment ID", shipment.id],
    ["Tracking Number", shipment.trackingNumber],
    ["Courier Partner", shipment.courier || "Not assigned"],
    ["Booking Date", formatDate(shipment.createdAt)],
    ["Package Weight", `${shipment.weight} kg`],
    ["Package Type", shipment.packageType],
    ["Payment Mode", shipment.paymentType],
    [
      "Shipping Amount",
      `₹${Number(shipment.amount || 0).toLocaleString("en-IN")}`,
    ],
  ];

  const events = [...(shipment.events || [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <div className="space-y-7">
      <Link
        to="/shipments"
        className="inline-flex items-center gap-2 text-gray-400 transition hover:text-orange-400"
      >
        <ArrowLeft size={18} />
        Back to Shipments
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm text-orange-400">SHIPMENT OVERVIEW</p>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Shipment Details
          </h1>
          <p className="mt-2 break-all text-sm text-gray-400">
            Tracking ID: {shipment.trackingNumber}
          </p>
        </div>

        <span
          className={`rounded-full px-4 py-2 text-xs font-bold ${statusColors[shipment.status] || "bg-gray-700 text-white"}`}
        >
          {formatStatus(shipment.status)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6 xl:col-span-2">
          <div className="mb-7 flex items-center gap-3">
            <Package className="text-orange-400" size={24} />
            <h2 className="text-lg font-semibold text-white">
              Shipment Information
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <DetailItem key={label} label={label} value={value} />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
          <div className="mb-7 flex items-center gap-3">
            <User className="text-orange-400" size={23} />
            <h2 className="text-lg font-semibold text-white">
              Sender & Receiver
            </h2>
          </div>

          <div className="space-y-7">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-orange-400">
                Sender
              </p>
              <p className="font-semibold text-white">
                {shipment.senderName}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm text-gray-400">
                <Phone size={14} />
                {shipment.senderPhone}
              </p>
            </div>

            <div className="border-t border-gray-800 pt-6">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-orange-400">
                Receiver
              </p>
              <p className="font-semibold text-white">
                {shipment.receiverName}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm text-gray-400">
                <Phone size={14} />
                {shipment.receiverPhone}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6 xl:col-span-3">
          <div className="mb-7 flex items-center gap-3">
            <MapPin className="text-orange-400" size={23} />
            <h2 className="text-lg font-semibold text-white">
              Pickup & Delivery
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            <div className="rounded-xl border border-gray-800 bg-[#0b1423] p-5">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-orange-400">
                Pickup Location
              </p>
              <h3 className="font-semibold text-white">
                {shipment.pickupCity}
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                {shipment.senderAddress}
              </p>
            </div>

            <div className="rounded-xl border border-gray-800 bg-[#0b1423] p-5">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-green-400">
                Delivery Location
              </p>
              <h3 className="font-semibold text-white">
                {shipment.deliveryCity}
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                {shipment.receiverAddress}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6 xl:col-span-3">
          <div className="mb-7 flex items-center gap-3">
            <Clock className="text-orange-400" size={23} />
            <h2 className="text-lg font-semibold text-white">
              Shipment Activity
            </h2>
          </div>

          {events.length === 0 ? (
            <p className="text-sm text-gray-400">
              No shipment activity recorded yet.
            </p>
          ) : (
            <div className="space-y-6">
              {events.map((event) => (
                <div key={event.id} className="flex gap-4">
                  <div className="mt-1">
                    <CheckCircle2 className="text-orange-400" size={20} />
                  </div>
                  <div className="min-w-0 flex-1 border-b border-gray-800 pb-5">
                    <p className="font-semibold text-white">
                      {formatStatus(event.status)}
                    </p>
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
                    <p className="mt-2 text-xs text-gray-500">
                      {formatDate(event.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
