
import express from "express";

import { protect } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/adminMiddleware.js";

import {
  getDashboardStats,
  getAdminUsers,
  getAdminShipments,
  updateAdminShipmentStatus,
  assignAdminShipmentCourier,
} from "../controllers/adminController.js";

const router = express.Router();

router.use(protect, requireAdmin);

router.get("/dashboard", getDashboardStats);
router.get("/users", getAdminUsers);
router.get("/shipments", getAdminShipments);

router.patch("/shipments/:id/status", updateAdminShipmentStatus);
router.patch("/shipments/:id/courier", assignAdminShipmentCourier);

export default router;
