
import "dotenv/config";
import express from "express";
import cors from "cors";

import { prisma } from "./src/config/prisma.js";
import authRoutes from "./src/routes/authRoutes.js";
import shipmentRoutes from "./src/routes/shipmentRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import walletRoutes from "./src/routes/walletRoutes.js";
const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

      if (
        !origin ||
        origin === allowedOrigin ||
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "SwiftShip API is running!",
  });
});

app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      success: true,
      message: "SwiftShip API and PostgreSQL connected!",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/shipments", shipmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/wallet", walletRoutes);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`SwiftShip API running on port ${PORT}`);
});
