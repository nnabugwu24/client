
import express from "express";
import crypto from "crypto";
import Order from "../models/Order.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();




// Generate bank transfer instructions
router.post("/:orderId", authenticate, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      user: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (order.payment?.status === "paid") {
      return res.status(400).json({
        message: "This order has already been paid"
      });
    }

    if (
      !Number.isFinite(order.totalAmount) ||
      order.totalAmount <= 0
    ) {
      return res.status(400).json({
        message: "Invalid order amount"
      });
    }

    // Reuse an existing pending reference
    if (!order.payment?.paymentReference) {
      const reference =
        "ENCO" +
        Date.now().toString() +
        crypto.randomBytes(3).toString("hex").toUpperCase();

      order.payment = {
        method: "kuda_transfer",
        status: "pending",
        paymentReference: reference,
        transactionReference: null,
        paidAt: null
      };

      await order.save();
    }

    return res.json({
      success: true,
      payment: {
        bankName: process.env.KUDA_BANK_NAME,
        accountName: process.env.KUDA_ACCOUNT_NAME,
        accountNumber: process.env.KUDA_ACCOUNT_NUMBER,
        amount: order.totalAmount,
        currency: "NGN",
        paymentReference: order.payment.paymentReference,
        orderId: order._id
      }
    });

  } catch (error) {
    console.error("Kuda payment error:", error);

    return res.status(500).json({
      message: "Unable to generate payment instructions"
    });
  }
});

export default router;
