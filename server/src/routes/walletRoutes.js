import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getWallet,
  rechargeWallet,
} from "../controllers/walletController.js";

const router = express.Router();

router.use(protect);

router.get("/", getWallet);
router.post("/recharge", rechargeWallet);

export default router;