
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";

// REGISTER: Public registration always creates USER
export const register = async (req, res) => {
  try {
    const { name, email, password, phone, company } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        phone: phone || null,
        company: company || null,
        role: "USER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        company: true,
        role: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful! Please login.",
      user,
    });
  } catch (error) {
    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed.",
    });
  }
};

// TOKEN GENERATOR
const generateToken = (user) => {
  return jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// USER LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || user.role !== "USER") {
      return res.status(401).json({
        success: false,
        message: "Invalid user email or password.",
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid user email or password.",
      });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      company: user.company,
      role: user.role,
    };

    return res.json({
      success: true,
      message: "User login successful!",
      token: generateToken(user),
      user: safeUser,
    });
  } catch (error) {
    console.error("User login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed.",
    });
  }
};

// ADMIN LOGIN
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Admin email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const admin = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!admin || admin.role !== "ADMIN") {
      return res.status(401).json({
        success: false,
        message: "Invalid admin email or password.",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin email or password.",
      });
    }

    return res.json({
      success: true,
      message: "Admin login successful!",
      token: generateToken(admin),
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      success: false,
      message: "Admin login failed.",
    });
  }
};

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

    res.json({ success: true, data: users });
  } catch (error) {
    console.error("Admin users error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load users.",
    });
  }
};

export const getAdminShipments = async (req, res) => {
  try {
    const shipments = await prisma.shipment.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        user: {
          select: { name: true, email: true },
        },
        events: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    res.json({ success: true, data: shipments });
  } catch (error) {
    console.error("Admin shipments error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load shipments.",
    });
  }
};

export const updateAdminShipmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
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

    const shipment = await prisma.shipment.findUnique({
      where: { id: req.params.id },
    });

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found.",
      });
    }

    const updatedShipment = await prisma.$transaction(async (tx) => {
      await tx.shipment.update({
        where: { id: shipment.id },
        data: { status },
      });

      await tx.shipmentEvent.create({
        data: {
          shipmentId: shipment.id,
          status,
          location: shipment.deliveryCity,
          description: `Shipment status updated to ${status} by admin.`,
        },
      });

      return tx.shipment.findUnique({
        where: { id: shipment.id },
        include: { events: { orderBy: { createdAt: "desc" } } },
      });
    });

    res.json({
      success: true,
      message: "Shipment status updated successfully.",
      data: updatedShipment,
    });
  } catch (error) {
    console.error("Admin status update error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update shipment status.",
    });
  }
};
