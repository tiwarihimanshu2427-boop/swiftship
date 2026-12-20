
import { prisma } from "../config/prisma.js";

// ADMIN DASHBOARD
export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();

    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      totalShipments,
      revenueData,
      pendingOrders,
      recentShipments,
      allStatuses,
      weeklyRecords,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "USER" } }),
      prisma.shipment.count(),
      prisma.shipment.aggregate({ _sum: { amount: true } }),
      prisma.shipment.count({ where: { status: "PENDING" } }),

      prisma.shipment.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true } },
        },
      }),

      prisma.shipment.findMany({
        select: { status: true },
      }),

      prisma.shipment.findMany({
        where: { createdAt: { gte: sevenDaysAgo, lte: now } },
        select: { createdAt: true },
      }),
    ]);

    const statusCounts = {};

    allStatuses.forEach(({ status }) => {
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    const weeklyShipments = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(sevenDaysAgo);
      date.setDate(sevenDaysAgo.getDate() + i);

      const nextDate = new Date(date);
      nextDate.setDate(date.getDate() + 1);

      const count = weeklyRecords.filter(
        (item) => item.createdAt >= date && item.createdAt < nextDate
      ).length;

      weeklyShipments.push({
        day: date.toLocaleDateString("en-US", { weekday: "short" }),
        count,
      });
    }

    const formattedShipments = recentShipments.map((shipment) => ({
      id: shipment.id,
      trackingNumber: shipment.trackingNumber,
      customerName: shipment.user?.name || "Unknown",
      senderName: shipment.senderName,
      receiverName: shipment.receiverName,
      pickupCity: shipment.pickupCity,
      deliveryCity: shipment.deliveryCity,
      courier: shipment.courier || "Not assigned",
      amount: Number(shipment.amount || 0),
      status: shipment.status,
      createdAt: shipment.createdAt,
    }));

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalShipments,
          totalRevenue: Number(revenueData._sum.amount || 0),
          pendingShipments: pendingOrders,
        },
        statusCounts: Object.entries(statusCounts).map(
          ([status, count]) => ({ status, count })
        ),
        weeklyShipments,
        recentShipments: formattedShipments,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard data.",
    });
  }
};

// ADMIN USERS
export const getAdminUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: "USER" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        company: true,
        createdAt: true,
        _count: {
          select: { shipments: true },
        },
      },
    });

    res.json({
      success: true,
      users: users.map((user) => ({
        ...user,
        totalShipments: user._count.shipments,
        _count: undefined,
      })),
    });
  } catch (error) {
    console.error("Admin users error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load users.",
    });
  }
};

// ADMIN SHIPMENTS
export const getAdminShipments = async (req, res) => {
  try {
    const shipments = await prisma.shipment.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { name: true, email: true },
        },
        events: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    res.json({
      success: true,
      shipments: shipments.map((shipment) => ({
        ...shipment,
        customerName: shipment.user?.name || "Unknown",
        customerEmail: shipment.user?.email || "",
        amount: Number(shipment.amount || 0),
      })),
    });
  } catch (error) {
    console.error("Admin shipments error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load shipments.",
    });
  }
};

// ADMIN UPDATE SHIPMENT STATUS
export const updateAdminShipmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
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

    const existingShipment = await prisma.shipment.findUnique({
      where: { id },
    });

    if (!existingShipment) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found.",
      });
    }

    const shipment = await prisma.$transaction(async (tx) => {
      await tx.shipment.update({
        where: { id },
        data: { status },
      });

      await tx.shipmentEvent.create({
        data: {
          shipmentId: id,
          status,
          location: location || existingShipment.deliveryCity,
          description:
            description || `Shipment status updated to ${status}.`,
        },
      });

      return tx.shipment.findUnique({
        where: { id },
        include: { events: { orderBy: { createdAt: "desc" } } },
      });
    });

    res.json({
      success: true,
      message: "Shipment status updated successfully.",
      shipment,
    });
  } catch (error) {
    console.error("Admin status update error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to update shipment status.",
    });
  }
};

// ADMIN ASSIGN COURIER PARTNER
export const assignAdminShipmentCourier = async (req, res) => {
  try {
    const { id } = req.params;
    const { courier } = req.body;

    const allowedCouriers = [
      "Delhivery",
      "Blue Dart",
      "DTDC",
      "Xpressbees",
      "Ecom Express",
      "India Post",
      "Shadowfax",
      "Ekart",
    ];

    if (
      courier !== null &&
      (typeof courier !== "string" || !allowedCouriers.includes(courier))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid courier partner.",
      });
    }

    const existingShipment = await prisma.shipment.findUnique({
      where: { id },
    });

    if (!existingShipment) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found.",
      });
    }

    const shipment = await prisma.shipment.update({
      where: { id },
      data: { courier },
    });

    return res.json({
      success: true,
      message: courier
        ? `${courier} assigned successfully.`
        : "Courier assignment removed successfully.",
      shipment,
    });
  } catch (error) {
    console.error("Courier assignment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to assign courier partner.",
    });
  }
};
