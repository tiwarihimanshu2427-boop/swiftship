
import { ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function RecentShipments({ shipments = [], loading = false }) {
  const navigate = useNavigate();

  const statusColors = {
    DELIVERED: "bg-emerald-500/10 text-emerald-400",
    OUT_FOR_DELIVERY: "bg-blue-500/10 text-blue-400",
    SHIPPED: "bg-blue-500/10 text-blue-400",
    PROCESSING: "bg-orange-500/10 text-orange-400",
    CONFIRMED: "bg-purple-500/10 text-purple-400",
    PENDING: "bg-amber-500/10 text-amber-400",
    CANCELLED: "bg-red-500/10 text-red-400",
  };

  const money = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);

  const formatStatus = (status = "PENDING") =>
    status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );

  const recentShipments = [...shipments]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111d30] p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Recent Shipments</h2>
          <p className="mt-1 text-sm text-slate-400">
            Track your latest shipments.
          </p>
        </div>

        <button
          onClick={() => navigate("/shipments")}
          className="flex items-center gap-2 text-sm font-bold text-orange-400 hover:text-orange-300"
        >
          View All <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left">
          <thead>
            <tr className="border-b border-white/[0.07] text-sm text-slate-500">
              <th className="py-4">Tracking ID</th>
              <th>Receiver</th>
              <th>Destination</th>
              <th>Courier</th>
              <th>Status</th>
              <th>Amount</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  Loading shipments...
                </td>
              </tr>
            ) : recentShipments.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No shipments found. Create your first shipment!
                </td>
              </tr>
            ) : (
              recentShipments.map((shipment) => {
                const status = (shipment.status || "PENDING").toUpperCase();

                return (
                  <tr
                    key={shipment.id}
                    onClick={() => navigate(`/shipments/${shipment.id}`)}
                    className="cursor-pointer border-b border-white/[0.05] text-sm text-slate-300 transition hover:bg-white/[0.03]"
                  >
                    <td className="py-5 font-medium text-orange-300">
                      {shipment.trackingNumber || shipment.id}
                    </td>
                    <td>{shipment.receiverName || "N/A"}</td>
                    <td>{shipment.deliveryCity || "N/A"}</td>
                    <td>{shipment.courier || "Not Assigned"}</td>
                    <td>
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                          statusColors[status] ||
                          "bg-slate-500/10 text-slate-400"
                        }`}
                      >
                        {formatStatus(status)}
                      </span>
                    </td>
                    <td className="font-medium text-white">
                      {money(shipment.amount)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
