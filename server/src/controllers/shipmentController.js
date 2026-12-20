
import { prisma } from "../config/prisma.js";

// CREATE SHIPMENT
// CREATE SHIPMENT WITH AUTOMATIC WALLET DEDUCTION
export const createShipment = async (req, res) => {
  try {
    const {
      senderName,
      senderPhone,
      senderAddress,
      receiverName,
      receiverPhone,
      receiverAddress,
      pickupCity,
      deliveryCity,
      weight,
      packageType,
      paymentType,
      courier,
    } = req.body;

    const requiredFields = {
      senderName,
      senderPhone,
      senderAddress,
      receiverName,
      receiverPhone,
      receiverAddress,
      pickupCity,
      deliveryCity,
      weight,
      packageType,
      paymentType,
      courier,
    };

    for (const [field, value] of Object.entries(requiredFields)) {
      if (
        value === undefined ||
        value === null ||
        String(value).trim() === ""
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} is required.`,
        });
      }
    }

    const numericWeight = Number(weight);

    if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
      return res.status(400).json({
        success: false,
        message: "Weight must be a positive number.",
      });
    }

    const courierRates = {
      Delhivery: { base: 60, extra: 25 },
      "Blue Dart": { base: 90, extra: 35 },
      DTDC: { base: 70, extra: 30 },
      "Ecom Express": { base: 55, extra: 25 },
    };

    const rate = courierRates[courier];

    if (!rate) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid courier partner.",
      });
    }

    const billableWeight = Math.max(1, Math.ceil(numericWeight));

    const shippingCharge =
      rate.base + (billableWeight - 1) * rate.extra;

    const trackingNumber = `SWS${Date.now()}${Math.floor(
      Math.random() * 1000
    )}`;

    const result = await prisma.$transaction(async (tx) => {
      // ATOMIC BALANCE CHECK AND DEDUCTION
      const deduction = await tx.user.updateMany({
        where: {
          id: req.user.userId,
          walletBalance: {
            gte: shippingCharge,
          },
        },
        data: {
          walletBalance: {
            decrement: shippingCharge,
          },
        },
      });

      if (deduction.count !== 1) {
        const user = await tx.user.findUnique({
          where: { id: req.user.userId },
          select: { walletBalance: true },
        });

        const error = new Error("INSUFFICIENT_WALLET_BALANCE");
        error.currentBalance = user?.walletBalance ?? 0;
        throw error;
      }

      const user = await tx.user.findUnique({
        where: { id: req.user.userId },
        select: { walletBalance: true },
      });

      const shipment = await tx.shipment.create({
        data: {
          trackingNumber,
          userId: req.user.userId,
          senderName,
          senderPhone,
          senderAddress,
          receiverName,
          receiverPhone,
          receiverAddress,
          pickupCity,
          deliveryCity,
          weight: numericWeight,
          packageType,
          paymentType,
          amount: shippingCharge,
          courier,

          events: {
            create: {
              status: "PENDING",
              location: pickupCity,
              description: "Shipment booked successfully.",
            },
          },
        },
        include: {
          events: true,
        },
      });

      const walletTransaction = await tx.walletTransaction.create({
        data: {
          userId: req.user.userId,
          shipmentId: shipment.id,
          type: "DEBIT",
          amount: shippingCharge,
          balanceAfter: user.walletBalance,
          description: `${courier} shipment booking charge`,
          status: "SUCCESS",
        },
      });

            return {
        shipment,
        balance: user.walletBalance,
        walletTransaction,
      };
    }, {
      maxWait: 10000,
      timeout: 20000,
    });
    

    return res.status(201).json({
      success: true,
      message: "Shipment created and wallet amount deducted successfully!",
      shipment: result.shipment,
      walletBalance: result.balance,
      shippingCharge,
      walletTransaction: result.walletTransaction,
    });
  } catch (error) {
    if (error.message === "INSUFFICIENT_WALLET_BALANCE") {
      return res.status(400).json({
        success: false,
        message: "Insufficient wallet balance. Please recharge your wallet.",
        balance: error.currentBalance,
      });
    }

    console.error("Create shipment error:", error);
    console.error("Error message:", error.message);
    console.error("Error code:", error.code);
    return res.status(500).json({
      success: false,
      message: "Unable to create shipment.",
    });
  }
};

// GET ALL USER SHIPMENTS
export const getShipments = async (req, res) => {
  try {
    const shipments = await prisma.shipment.findMany({
      where: {
        userId: req.user.userId,
      },
      include: {
        events: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      success: true,
      count: shipments.length,
      shipments,
    });
  } catch (error) {
    console.error("Get shipments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch shipments.",
    });
  }
};

// GET SINGLE SHIPMENT
export const getShipmentById = async (req, res) => {
  try {
    const shipment = await prisma.shipment.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.userId,
      },
      include: {
        events: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found.",
      });
    }

    return res.json({
      success: true,
      shipment,
    });
  } catch (error) {
    console.error("Get shipment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch shipment.",
    });
  }
};

// UPDATE SHIPMENT STATUS + SAVE TRACKING EVENT
export const updateShipmentStatus = async (req, res) => {
  try {
    const { status, location, description } = req.body;

    const allowedStatuses = [
      "PENDING",
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid shipment status.",
      });
    }

    const existingShipment = await prisma.shipment.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.userId,
      },
    });

    if (!existingShipment) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found.",
      });
    }

    const shipment = await prisma.$transaction(async (tx) => {
      const updatedShipment = await tx.shipment.update({
        where: {
          id: req.params.id,
        },
        data: {
          status,
        },
      });

      await tx.shipmentEvent.create({
        data: {
          shipmentId: req.params.id,
          status,
          location: location || null,
          description:
            description || `Shipment status updated to ${status}.`,
        },
      });

      return tx.shipment.findUnique({
        where: {
          id: req.params.id,
        },
        include: {
          events: {
            orderBy: {
              createdAt: "desc",
            },
          },
        },
      });
    });

    return res.json({
      success: true,
      message: "Shipment status and tracking history updated!",
      shipment,
    });
  } catch (error) {
    console.error("Update shipment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update shipment status.",
    });
  }
};

// PUBLIC TRACKING BY TRACKING NUMBER
export const trackShipment = async (req, res) => {
  try {
    const shipment = await prisma.shipment.findUnique({
      where: {
        trackingNumber: req.params.trackingNumber,
      },
      select: {
        trackingNumber: true,
        status: true,
        courier: true,
        pickupCity: true,
        deliveryCity: true,
        createdAt: true,
        updatedAt: true,
        events: {
          orderBy: {
            createdAt: "asc",
          },
          select: {
            status: true,
            location: true,
            description: true,
            createdAt: true,
          },
        },
      },
    });

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "Tracking number not found.",
      });
    }

    return res.json({
      success: true,
      shipment,
    });
  } catch (error) {
    console.error("Tracking error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to track shipment.",
    });
  }
};
