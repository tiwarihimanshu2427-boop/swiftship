
import { useEffect, useState } from "react";
import {
  Wallet as WalletIcon,
  IndianRupee,
  Package,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  Clock,
  Plus,
  CheckCircle2,
  History,
  X,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";

import {
  getWallet,
  rechargeWallet,
  getMyShipments,
} from "../services/api";

const QUICK_AMOUNTS = [500, 1000, 2000, 5000];

export default function Wallet() {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [shipments, setShipments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [recharging, setRecharging] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showAddMoney, setShowAddMoney] = useState(false);
  const [amount, setAmount] = useState("");

  const formatMoney = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [walletResponse, shipmentResponse] = await Promise.all([
        getWallet(),
        getMyShipments(),
      ]);

      setBalance(Number(walletResponse.balance || 0));
      setTransactions(walletResponse.transactions || []);
      setShipments(shipmentResponse.shipments || []);
    } catch (err) {
      setError(err.message || "Unable to load wallet details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addMoney = async () => {
    const rechargeAmount = Number(amount);

    if (
      !Number.isFinite(rechargeAmount) ||
      rechargeAmount < 100 ||
      rechargeAmount > 50000
    ) {
      setError("Enter an amount between ₹100 and ₹50,000.");
      return;
    }

    try {
      setRecharging(true);
      setError("");
      setSuccess("");

      const response = await rechargeWallet(rechargeAmount);

      setBalance(Number(response.balance || 0));

      setAmount("");
      setShowAddMoney(false);
      setSuccess(response.message || "Wallet recharged successfully!");

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to recharge wallet.");
    } finally {
      setRecharging(false);
    }
  };

  const recordedAmount = shipments.reduce(
    (total, shipment) => total + Number(shipment.amount || 0),
    0
  );

  const totalCredits = transactions
    .filter((transaction) => transaction.type === "CREDIT")
    .reduce((total, transaction) => total + Number(transaction.amount || 0), 0);

  const totalDebits = transactions
    .filter((transaction) => transaction.type === "DEBIT")
    .reduce((total, transaction) => total + Number(transaction.amount || 0), 0);

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold text-orange-400">
            PAYMENTS & BILLING
          </p>
          <h1 className="text-3xl font-bold text-white">My Wallet</h1>
          <p className="mt-2 text-gray-400">
            Manage your wallet balance and transactions.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-gray-700 px-4 py-3 text-sm text-white hover:border-orange-400 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">
          <AlertCircle size={20} />
          <p className="flex-1 text-sm">{error}</p>
          <button onClick={() => setError("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* SUCCESS */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-green-400">
          <CheckCircle2 size={20} />
          <p className="text-sm">{success}</p>
          <button onClick={() => setSuccess("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* WALLET BALANCE CARD */}
      <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 p-7 shadow-xl shadow-orange-950/20">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-sm text-orange-100">
              Available Wallet Balance
            </p>

            <h2 className="mt-3 text-4xl font-bold text-white">
              {loading ? "Loading..." : formatMoney(balance)}
            </h2>

            <p className="mt-3 text-sm text-orange-100">
              Your server-side SwiftShip wallet balance
            </p>
          </div>

          <div className="rounded-xl bg-white/20 p-4">
            <WalletIcon size={34} className="text-white" />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5">
          <div className="flex items-center gap-2 text-sm text-orange-100">
            <CreditCard size={18} />
            SwiftShip Wallet
          </div>

          <button
            onClick={() => {
              setError("");
              setShowAddMoney(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-orange-600 transition hover:bg-orange-50"
          >
            <Plus size={18} />
            Add Money
          </button>
        </div>
      </div>

      {/* RECHARGE SECTION */}
      {showAddMoney && (
        <div className="rounded-2xl border border-orange-500/30 bg-[#111827] p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">
                Add Money to Wallet
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Choose an amount for demo recharge.
              </p>
            </div>

            <button
              onClick={() => setShowAddMoney(false)}
              className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <p className="mb-3 text-sm font-medium text-gray-300">
            Select Amount
          </p>

          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {QUICK_AMOUNTS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setAmount(String(value))}
                className={`rounded-xl border p-4 font-semibold transition ${
                  Number(amount) === value
                    ? "border-orange-500 bg-orange-500/10 text-orange-400"
                    : "border-gray-700 text-white hover:border-orange-400"
                }`}
              >
                ₹{value.toLocaleString("en-IN")}
              </button>
            ))}
          </div>

          <label className="mb-2 block text-sm text-gray-300">
            Custom Amount
          </label>

          <div className="mb-5 flex items-center rounded-xl border border-gray-700 bg-[#0b1423] px-4 focus-within:border-orange-500">
            <IndianRupee size={19} className="text-gray-400" />
            <input
              type="number"
              min="100"
              max="50000"
              step="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount (₹100 - ₹50,000)"
              className="w-full bg-transparent px-3 py-4 text-white outline-none"
            />
          </div>

          <div className="mb-5 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-sm text-yellow-400">
            Demo mode: No real payment will be processed. The amount will
            be credited directly to your testing wallet.
          </div>

          <button
            onClick={addMoney}
            disabled={recharging}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-4 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {recharging ? (
              <>
                <RefreshCw size={19} className="animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Plus size={19} />
                Add {amount ? formatMoney(amount) : "Money"} to Wallet
              </>
            )}
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
          <WalletIcon className="text-orange-400" size={23} />
          <p className="mt-4 text-sm text-gray-400">Wallet Balance</p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            {loading ? "..." : formatMoney(balance)}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
          <ArrowDownLeft className="text-green-400" size={23} />
          <p className="mt-4 text-sm text-gray-400">Total Credits</p>
          <h2 className="mt-2 text-2xl font-bold text-green-400">
            {loading ? "..." : formatMoney(totalCredits)}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
          <ArrowUpRight className="text-red-400" size={23} />
          <p className="mt-4 text-sm text-gray-400">Total Debits</p>
          <h2 className="mt-2 text-2xl font-bold text-red-400">
            {loading ? "..." : formatMoney(totalDebits)}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
          <Package className="text-orange-400" size={23} />
          <p className="mt-4 text-sm text-gray-400">Total Shipments</p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            {loading ? "..." : shipments.length}
          </h2>
        </div>
      </div>

      {/* DEMO NOTICE */}
      <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5">
        <div className="flex gap-3">
          <ShieldCheck size={22} className="shrink-0 text-yellow-400" />
          <div>
            <h3 className="font-semibold text-white">
              Demo Wallet Notice
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-400">
              Wallet balance and transaction records are stored in the
              database. Recharge is currently in demo mode and does not
              process real payments. Shipment booking charges are deducted
              automatically from this wallet.
            </p>
          </div>
        </div>
      </div>

      {/* TRANSACTION HISTORY */}
      <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
        <div className="mb-6 flex items-center gap-3">
          <History className="text-orange-400" size={22} />
          <div>
            <h2 className="text-xl font-semibold text-white">
              Wallet Transactions
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Recharge and shipment deduction history.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-400">
            Loading transactions...
          </p>
        ) : transactions.length === 0 ? (
          <div className="py-10 text-center">
            <CreditCard className="mx-auto mb-3 text-gray-500" size={35} />
            <p className="font-medium text-white">No transactions yet</p>
            <p className="mt-2 text-sm text-gray-400">
              Your wallet activity will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((transaction) => {
              const isCredit = transaction.type === "CREDIT";

              return (
                <div
                  key={transaction.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-800 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`rounded-xl p-3 ${
                        isCredit ? "bg-green-500/10" : "bg-red-500/10"
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft
                          className="text-green-400"
                          size={20}
                        />
                      ) : (
                        <ArrowUpRight
                          className="text-red-400"
                          size={20}
                        />
                      )}
                    </div>

                    <div>
                      <p className="font-semibold text-white">
                        {transaction.description ||
                          (isCredit ? "Wallet Recharge" : "Shipment Charge")}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {transaction.createdAt
                          ? new Date(transaction.createdAt).toLocaleString(
                              "en-IN"
                            )
                          : "Date unavailable"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Balance after transaction:{" "}
                        {formatMoney(transaction.balanceAfter)}
                      </p>

                      <p
                        className={`mt-1 text-xs ${
                          transaction.status === "SUCCESS"
                            ? "text-green-400"
                            : "text-yellow-400"
                        }`}
                      >
                        {transaction.status}
                      </p>
                    </div>
                  </div>

                  <p
                    className={`font-bold ${
                      isCredit ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {isCredit ? "+" : "-"}
                    {formatMoney(transaction.amount)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SHIPMENT RECORDS */}
      <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6">
        <h2 className="mb-2 text-xl font-semibold text-white">
          Shipment Amount Records
        </h2>
        <p className="mb-6 text-sm text-gray-400">
          Shipping charges associated with your bookings.
        </p>

        {loading ? (
          <p className="py-8 text-center text-gray-400">
            Loading records...
          </p>
        ) : shipments.length === 0 ? (
          <div className="py-10 text-center">
            <Package className="mx-auto mb-3 text-gray-500" size={35} />
            <p className="font-medium text-white">No shipment records</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b border-gray-800 text-xs uppercase text-gray-500">
                  <th className="py-4 pr-4">Tracking Number</th>
                  <th className="py-4 pr-4">Date</th>
                  <th className="py-4 pr-4">Courier</th>
                  <th className="py-4 pr-4">Amount</th>
                  <th className="py-4">Shipment Status</th>
                </tr>
              </thead>

              <tbody>
                {shipments.map((shipment) => (
                  <tr
                    key={shipment.id}
                    className="border-b border-gray-800 text-sm text-gray-300"
                  >
                    <td className="py-5 pr-4 font-medium text-white">
                      {shipment.trackingNumber}
                    </td>

                    <td className="py-5 pr-4">
                      {shipment.createdAt
                        ? new Date(shipment.createdAt).toLocaleDateString(
                            "en-IN"
                          )
                        : "—"}
                    </td>

                    <td className="py-5 pr-4">
                      {shipment.courier || "—"}
                    </td>

                    <td className="py-5 pr-4 font-semibold text-white">
                      {formatMoney(shipment.amount)}
                    </td>

                    <td className="py-5">
                      <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs text-orange-400">
                        {(shipment.status || "UNKNOWN").replaceAll("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500">
        <Clock size={14} />
        Wallet records are stored on the server. Real payment gateway
        integration is pending.
      </div>
    </div>
  );
}
