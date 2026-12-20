
import express from "express";

import {
  createShipment,
  getShipments,
  getShipmentById,
  updateShipmentStatus,
  trackShipment,
} from "../controllers/shipmentController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public tracking route (no login required)
router.get("/track/:trackingNumber", trackShipment);

// Protected routes
router.use(protect);

router.post("/", createShipment);

router.get("/", getShipments);

router.get("/:id", getShipmentById);

router.patch("/:id/status", updateShipmentStatus);

export default router;
