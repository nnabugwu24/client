
import express from "express";

import {
  createOrder,
  verifyPayment,
  getMyOrders,
  getAllOrders,
  updateOrderStatus
} from "../controllers/orderController.js";


import {authenticate} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer routes
router.post("/", authenticate, createOrder);

router.get("/my-orders", authenticate, getMyOrders);

router.get("/verify/:reference", authenticate, verifyPayment);

// Admin routes
router.get("/admin/all", authenticate, async (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required"
    });
  }
  next();
}, getAllOrders);

router.patch("/admin/:id/status", authenticate, async (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required"
    });
  }
  next();
}, updateOrderStatus);

export default router;