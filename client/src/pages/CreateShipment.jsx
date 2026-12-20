
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  MapPin,
  UserRound,
  Truck,
  ArrowRight,
  LoaderCircle,
  CheckCircle2,
  Wallet,
  IndianRupee,
  AlertCircle,
} from "lucide-react";
import { createShipment, getWallet } from "../services/api";

const initialForm = {
  senderName: "",
  senderPhone: "",
  senderAddress: "",
  pickupCity: "",
  pickupPincode: "",
  pickupState: "",
  pickupPostOffice: "",
  receiverName: "",
  receiverPhone: "",
  receiverAddress: "",
  deliveryCity: "",
  deliveryPincode: "",
  deliveryState: "",
  deliveryPostOffice: "",
  weight: "1",
  packageType: "PARCEL",
  paymentType: "PREPAID",
  courier: "",
};

// Demo/test rates only. Backend independently validates and calculates the charge.
const COURIER_RATES = {
  Delhivery: { base: 60, extra: 25 },
  "Blue Dart": { base: 90, extra: 35 },
  DTDC: { base: 70, extra: 30 },
  "Ecom Express": { base: 55, extra: 25 },
};

async function fetchPincodeAddress(pincode, signal) {
  const response = await fetch(
    `https://api.postalpincode.in/pincode/${pincode}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error("Unable to fetch PIN code details.");
  }

  const result = await response.json();
  const data = result?.[0];

  if (data?.Status !== "Success" || !data?.PostOffice?.length) {
    throw new Error("No address found for this PIN code.");
  }

  const office = data.PostOffice[0];

  return {
    city: office.District || "",
    state: office.State || "",
    postOffice: office.Name || "",
  };
}

export default function CreateShipment() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [walletBalance, setWalletBalance] = useState(null);
  const [walletLoading, setWalletLoading] = useState(true);

  const [pinLoading, setPinLoading] = useState({
    pickup: false,
    delivery: false,
  });

  const [pinErrors, setPinErrors] = useState({
    pickup: "",
    delivery: "",
  });

  const [error, setError] = useState("");

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#111c2e] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-orange-400";

  const labelClass = "mb-2 block text-sm font-medium text-slate-300";

  const billableWeight = Math.max(1, Math.ceil(Number(form.weight) || 0));

  const estimatedCharge = useMemo(() => {
    const rate = COURIER_RATES[form.courier];

    if (!rate || !Number(form.weight) || Number(form.weight) <= 0) {
      return 0;
    }

    return rate.base + (billableWeight - 1) * rate.extra;
  }, [form.courier, form.weight, billableWeight]);

  const formatMoney = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN")}`;

  const loadWallet = async () => {
    try {
      setWalletLoading(true);
      const response = await getWallet();
      setWalletBalance(Number(response.balance || 0));
    } catch (err) {
      setWalletBalance(null);
      setError(err.message || "Unable to load wallet balance.");
    } finally {
      setWalletLoading(false);
    }
  };

  useEffect(() => {
    loadWallet();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");

    if (name === "pickupPincode" || name === "deliveryPincode") {
      const type = name === "pickupPincode" ? "pickup" : "delivery";

      setPinErrors((prev) => ({
        ...prev,
        [type]: "",
      }));

      if (value.length !== 6 || !/^\d{6}$/.test(value)) {
        setForm((prev) => ({
          ...prev,
          ...(type === "pickup"
            ? {
                pickupCity: "",
                pickupState: "",
                pickupPostOffice: "",
              }
            : {
                deliveryCity: "",
                deliveryState: "",
                deliveryPostOffice: "",
              }),
        }));
      }
    }
  };

  // AUTOMATIC PICKUP PIN CODE LOOKUP
  useEffect(() => {
    const pincode = form.pickupPincode;

    if (!/^\d{6}$/.test(pincode)) {
      setPinLoading((prev) => ({ ...prev, pickup: false }));
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setPinLoading((prev) => ({ ...prev, pickup: true }));
      setPinErrors((prev) => ({ ...prev, pickup: "" }));

      try {
        const address = await fetchPincodeAddress(
          pincode,
          controller.signal
        );

        setForm((prev) => {
          if (prev.pickupPincode !== pincode) return prev;

          return {
            ...prev,
            pickupCity: address.city,
            pickupState: address.state,
            pickupPostOffice: address.postOffice,
            senderAddress:
              prev.senderAddress ||
              `${address.postOffice}, ${address.city}, ${address.state}`,
          };
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          setPinErrors((prev) => ({
            ...prev,
            pickup: err.message || "Unable to find pickup address.",
          }));
        }
      } finally {
        if (!controller.signal.aborted) {
          setPinLoading((prev) => ({ ...prev, pickup: false }));
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
      setPinLoading((prev) => ({ ...prev, pickup: false }));
    };
  }, [form.pickupPincode]);

  // AUTOMATIC DELIVERY PIN CODE LOOKUP
  useEffect(() => {
    const pincode = form.deliveryPincode;

    if (!/^\d{6}$/.test(pincode)) {
      setPinLoading((prev) => ({ ...prev, delivery: false }));
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setPinLoading((prev) => ({ ...prev, delivery: true }));
      setPinErrors((prev) => ({ ...prev, delivery: "" }));

      try {
        const address = await fetchPincodeAddress(
          pincode,
          controller.signal
        );

        setForm((prev) => {
          if (prev.deliveryPincode !== pincode) return prev;

          return {
            ...prev,
            deliveryCity: address.city,
            deliveryState: address.state,
            deliveryPostOffice: address.postOffice,
            receiverAddress:
              prev.receiverAddress ||
              `${address.postOffice}, ${address.city}, ${address.state}`,
          };
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          setPinErrors((prev) => ({
            ...prev,
            delivery: err.message || "Unable to find delivery address.",
          }));
        }
      } finally {
        if (!controller.signal.aborted) {
          setPinLoading((prev) => ({ ...prev, delivery: false }));
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
      setPinLoading((prev) => ({ ...prev, delivery: false }));
    };
  }, [form.deliveryPincode]);

  // CREATE SHIPMENT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(form.pickupPincode)) {
      setError("Enter a valid 6-digit pickup PIN code.");
      return;
    }

    if (!/^\d{6}$/.test(form.deliveryPincode)) {
      setError("Enter a valid 6-digit delivery PIN code.");
      return;
    }

    if (!form.pickupCity || !form.deliveryCity) {
      setError("Please wait for both PIN code addresses to load.");
      return;
    }

    if (!form.senderAddress.trim() || !form.receiverAddress.trim()) {
      setError("Please enter complete pickup and delivery addresses.");
      return;
    }

    if (
      form.senderPhone.replace(/\D/g, "").length < 10 ||
      form.receiverPhone.replace(/\D/g, "").length < 10
    ) {
      setError("Please enter valid 10-digit phone numbers.");
      return;
    }

    if (!Number.isFinite(Number(form.weight)) || Number(form.weight) <= 0) {
      setError("Please enter a valid package weight.");
      return;
    }

    if (!form.courier || !COURIER_RATES[form.courier]) {
      setError("Please select a courier partner.");
      return;
    }

    if (walletBalance === null) {
      setError("Wallet balance is unavailable. Please refresh and try again.");
      return;
    }

    if (walletBalance < estimatedCharge) {
      setError(
        `Insufficient wallet balance. You need ${formatMoney(
          estimatedCharge
        )}. Please recharge your wallet.`
      );
      return;
    }

    setLoading(true);

    try {
      const payload = {
        senderName: form.senderName.trim(),
        senderPhone: form.senderPhone.trim(),
        senderAddress: `${form.senderAddress.trim()}, PIN: ${form.pickupPincode}`,
        pickupCity: form.pickupCity,

        receiverName: form.receiverName.trim(),
        receiverPhone: form.receiverPhone.trim(),
        receiverAddress: `${form.receiverAddress.trim()}, PIN: ${form.deliveryPincode}`,
        deliveryCity: form.deliveryCity,

        weight: Number(form.weight),
        packageType: form.packageType,
        paymentType: form.paymentType,
        courier: form.courier,
      };

      // Backend calculates the final charge and deducts wallet balance atomically.
      const response = await createShipment(payload);
      const shipment = response?.shipment;

      if (typeof response?.walletBalance === "number") {
        setWalletBalance(response.walletBalance);
      } else {
        await loadWallet();
      }

      if (shipment?.id) {
        navigate(`/shipments/${shipment.id}`);
      } else {
        navigate("/shipments");
      }
    } catch (err) {
      setError(err.message || "Unable to create shipment.");

      // Refresh balance in case the server rejected the booking.
      try {
        const response = await getWallet();
        setWalletBalance(Number(response.balance || 0));
      } catch {
        // Keep the original booking error visible.
      }
    } finally {
      setLoading(false);
    }
  };

  // ADDRESS SECTION
  const renderAddressSection = (type) => {
    const isPickup = type === "pickup";

    const title = isPickup ? "Pickup Address" : "Delivery Address";
    const pinName = isPickup ? "pickupPincode" : "deliveryPincode";
    const cityName = isPickup ? "pickupCity" : "deliveryCity";
    const stateName = isPickup ? "pickupState" : "deliveryState";
    const officeName = isPickup ? "pickupPostOffice" : "deliveryPostOffice";
    const addressName = isPickup ? "senderAddress" : "receiverAddress";

    return (
      <section className="rounded-2xl border border-white/10 bg-[#0d1728] p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-400">
            <MapPin size={21} />
          </div>

          <div>
            <h3 className="font-bold text-white">{title}</h3>
            <p className="text-xs text-slate-500">
              Address will load automatically using PIN code.
            </p>
          </div>
        </div>

        <div className="mb-5">
          <label className={labelClass}>PIN Code *</label>
          <input
            name={pinName}
            value={form[pinName]}
            onChange={handleChange}
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            placeholder="Enter 6-digit PIN code"
            required
            className={inputClass}
          />

          {pinLoading[type] && (
            <p className="mt-2 flex items-center gap-2 text-xs text-orange-400">
              <LoaderCircle size={14} className="animate-spin" />
              Fetching address automatically...
            </p>
          )}

          {pinErrors[type] && (
            <p className="mt-2 text-xs text-red-400">{pinErrors[type]}</p>
          )}
        </div>

        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>City / District *</label>
            <input
              name={cityName}
              value={form[cityName]}
              onChange={handleChange}
              placeholder="Auto-filled from PIN"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>State</label>
            <input
              name={stateName}
              value={form[stateName]}
              onChange={handleChange}
              placeholder="Auto-filled from PIN"
              className={inputClass}
            />
          </div>
        </div>

        <div className="mb-5">
          <label className={labelClass}>Post Office</label>
          <input
            name={officeName}
            value={form[officeName]}
            onChange={handleChange}
            placeholder="Auto-filled from PIN"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Complete Address *</label>
          <textarea
            name={addressName}
            value={form[addressName]}
            onChange={handleChange}
            rows={3}
            required
            placeholder="House number, street, area and landmark..."
            className={`${inputClass} resize-y`}
          />
          <p className="mt-2 text-xs text-slate-500">
            Please add house number, street and landmark.
          </p>
        </div>

        {form[cityName] && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            <CheckCircle2 size={16} />
            Address found successfully.
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10">
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm text-orange-400">
          <Package size={17} />
          Shipment Management
        </div>

        <h1 className="text-3xl font-bold text-white">Create New Shipment</h1>
        <p className="mt-2 text-sm text-slate-400">
          Enter sender and receiver details to create your shipment.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0d1728] p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-orange-500/10 p-3 text-orange-400">
            <Wallet size={23} />
          </div>
          <div>
            <p className="text-sm text-slate-400">Available Wallet Balance</p>
            <p className="mt-1 text-xl font-bold text-white">
              {walletLoading
                ? "Loading..."
                : walletBalance === null
                  ? "Unavailable"
                  : formatMoney(walletBalance)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/wallet")}
          className="rounded-xl border border-orange-500/30 px-4 py-2.5 text-sm font-semibold text-orange-400 transition hover:bg-orange-500/10"
        >
          Recharge Wallet
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-white/10 bg-[#0d1728] p-5 sm:p-6">
            <div className="mb-6 flex items-center gap-3">
              <UserRound className="text-orange-400" size={22} />
              <h3 className="font-bold text-white">Sender Details</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Sender Name *</label>
                <input
                  name="senderName"
                  value={form.senderName}
                  onChange={handleChange}
                  required
                  placeholder="Enter sender name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Sender Phone *</label>
                <input
                  name="senderPhone"
                  value={form.senderPhone}
                  onChange={handleChange}
                  required
                  type="tel"
                  placeholder="Enter phone number"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#0d1728] p-5 sm:p-6">
            <div className="mb-6 flex items-center gap-3">
              <UserRound className="text-orange-400" size={22} />
              <h3 className="font-bold text-white">Receiver Details</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Receiver Name *</label>
                <input
                  name="receiverName"
                  value={form.receiverName}
                  onChange={handleChange}
                  required
                  placeholder="Enter receiver name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Receiver Phone *</label>
                <input
                  name="receiverPhone"
                  value={form.receiverPhone}
                  onChange={handleChange}
                  required
                  type="tel"
                  placeholder="Enter phone number"
                  className={inputClass}
                />
              </div>
            </div>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {renderAddressSection("pickup")}
          {renderAddressSection("delivery")}
        </div>

        <section className="rounded-2xl border border-white/10 bg-[#0d1728] p-5 sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <Truck className="text-orange-400" size={22} />
            <h3 className="font-bold text-white">Package Details</h3>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className={labelClass}>Weight (KG) *</label>
              <input
                name="weight"
                type="number"
                min="0.1"
                step="0.1"
                value={form.weight}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Package Type *</label>
              <select
                name="packageType"
                value={form.packageType}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="PARCEL">Parcel</option>
                <option value="DOCUMENT">Document</option>
                <option value="BOX">Box</option>
                <option value="FRAGILE">Fragile</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Payment Type *</label>
              <select
                name="paymentType"
                value={form.paymentType}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="PREPAID">Prepaid</option>
                <option value="COD">Cash on Delivery</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <label className={labelClass}>Select Courier Partner *</label>
            <select
              name="courier"
              value={form.courier}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="">Choose courier partner</option>
              {Object.keys(COURIER_RATES).map((courier) => (
                <option key={courier} value={courier}>
                  {courier}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 rounded-xl border border-orange-500/20 bg-orange-500/5 p-5">
            <div className="flex items-center gap-2 text-orange-400">
              <IndianRupee size={19} />
              <h4 className="font-semibold">Estimated Shipping Charge</h4>
            </div>

            <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-3xl font-bold text-white">
                  {formatMoney(estimatedCharge)}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {form.courier
                    ? `${form.courier} · ${billableWeight} kg billable weight`
                    : "Select a courier to see the estimate"}
                </p>
              </div>

              {form.courier && (
                <span className="rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-300">
                  {formatMoney(COURIER_RATES[form.courier].base)} first kg
                  {" + "}
                  {formatMoney(COURIER_RATES[form.courier].extra)} / extra kg
                </span>
              )}
            </div>

            <p className="mt-4 text-xs leading-5 text-slate-400">
              Demo pricing for development and testing only. These are not
              live courier quotes. The server calculates the final charge
              and deducts it from your wallet when booking.
            </p>
          </div>
        </section>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/shipments")}
            className="rounded-xl border border-white/10 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              loading ||
              walletLoading ||
              pinLoading.pickup ||
              pinLoading.delivery
            }
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-7 py-3 font-bold text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating Shipment..." : "Create Shipment"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </div>
      </form>
    </div>
  );
}
