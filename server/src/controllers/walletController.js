import { prisma } from "../config/prisma.js";

// GET WALLET BALANCE + TRANSACTION HISTORY
export const getWallet = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        walletBalance: true,
        walletTransactions: {
          orderBy: { createdAt: "desc" },
          take: 50,
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.json({
      success: true,
      balance: user.walletBalance,
      transactions: user.walletTransactions,
    });
  } catch (error) {
    console.error("Get wallet error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch wallet.",
    });
  }
};

// DEMO WALLET RECHARGE
export const rechargeWallet = async (req, res) => {
  try {
    const amount = Number(req.body.amount);

    if (!Number.isFinite(amount) || amount < 100 || amount > 50000) {
      return res.status(400).json({
        success: false,
        message: "Recharge amount must be between ₹100 and ₹50,000.",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: req.user.userId },
        data: {
          walletBalance: { increment: amount },
        },
        select: { walletBalance: true },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          userId: req.user.userId,
          type: "CREDIT",
          amount,
          balanceAfter: user.walletBalance,
          description: "Demo wallet recharge",
          status: "SUCCESS",
        },
      });

      return { user, transaction };
    });

    return res.json({
      success: true,
      message: "Wallet recharged successfully!",
      balance: result.user.walletBalance,
      transaction: result.transaction,
      demo: true,
    });
  } catch (error) {
    console.error("Recharge wallet error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to recharge wallet.",
    });
  }
};