
import express from "express";

import {
  initializePayment,
} from "../controllers/paymentController.js";

import {
  verifyPayment,
} from "../controllers/paymentVerificationController.js";

import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

// Initialize payment
router.post(
  "/initialize",
  authenticate,
  initializePayment
);

// Verify payment
router.get(
  "/verify/:reference",
  authenticate,
  verifyPayment
);

export default router;