
import express from "express";
import crypto from "crypto";

import Order from "../models/Order.js";
import KudaWebhookEvent from "../models/KudaWebhookEvent.js";

import {
  verifyIncomingPayment
} from "../config/kudaVerification.js";

const router = express.Router();

// Constant-time credential comparison
function safeCompare(a, b) {
  const first = Buffer.from(String(a));
  const second = Buffer.from(String(b));

  return (
    first.length === second.length &&
    crypto.timingSafeEqual(first, second)
  );
}

// Authenticate Kuda webhook
function authenticateKuda(req, res, next) {
  const username = req.headers.username;
  const encodedPassword = req.headers.password;

  if (!username || !encodedPassword) {
    return res.sendStatus(401);
  }

  const encoded = String(encodedPassword);

  if (
    !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)
  ) {
    return res.sendStatus(401);
  }

  const password = Buffer
    .from(encoded, "base64")
    .toString("utf8");

  if (
    !safeCompare(username, process.env.KUDA_WEBHOOK_USERNAME) ||
    !safeCompare(password, process.env.KUDA_WEBHOOK_PASSWORD)
  ) {
    return res.sendStatus(401);
  }

  next();
}

function escapeRegex(value) {
  return String(value).replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
}

// Process a saved webhook notification
export async function processKudaEvent(eventId) {
  const event = await KudaWebhookEvent.findOneAndUpdate(
    {
      _id: eventId,
      status: { $in: ["received", "unmatched", "failed"] }
    },
    {
      $set: { status: "processing" }
    },
    { new: true }
  );

  if (!event) return;

  try {
    const payload = event.payload;

    if (
      payload.eventType !== "Transaction.Notification" ||
      String(payload.transactionType).toLowerCase() !== "credit" ||
      String(payload.transactionScope).toLowerCase() !== "inward"
    ) {
      event.status = "ignored";
      await event.save();
      return;
    }

    const narration = String(payload.narrations || "");

    const candidates = [
      ...(narration.match(
        /ENCO\d{13}[A-F0-9]{6}/gi
      ) || []),

      String(payload.clientRequestRef || "")
    ].filter(Boolean);

    const order = await Order.findOne({
      "payment.paymentReference": {
        $in: candidates
      },
      "payment.status": "pending"
    });

    //if (order) break;
  

    if (!order) {
    event.status = "unmatched";
    event.error = "No matching pending order found";
   await event.save();
    return;
   }

   // Verify with Kuda's actual account transaction records
    const verified = await verifyIncomingPayment(
    payload,
    order
    );

    if (!verified) {
      event.status = "failed";
      event.error = "Kuda transaction verification failed";
      await event.save();
      return;
    }

    // Atomic update prevents multiple webhook credits
    const updatedOrder = await Order.findOneAndUpdate(
      {
      _id: order._id,
      "payment.status": "pending",
      "payment.paymentReference":
        order.payment.paymentReference
      },
      {
      $set: {
        "payment.status": "paid",
        "payment.transactionReference":
          payload.transactionReference,
        "payment.paidAt": new Date()
       }
     },
     { new: true }
   );

   if (!updatedOrder) {
    event.status = "ignored";
    event.error = "Order was already processed";
    await event.save();
    return;
   }

    event.status = "processed";
    event.orderId = updatedOrder._id;
    event.processedAt = new Date();

     await event.save();

    console.log(
    "Enco order payment confirmed:",
    updatedOrder._id.toString()
    );

  } catch (error) {
  console.error("Kuda processing error:", error);

  event.status = "failed";
  event.error = error.message;

  await event.save();
 }
}

// Receive webhook
router.post(
  "/kuda",
  authenticateKuda,
  async (req, res) => {
    try {
      const payload = req.body;

      if (
        payload.eventType !== "Transaction.Notification" ||
        !payload.transactionReference
      ) {
        return res.sendStatus(400);
      }

      await KudaWebhookEvent.create({
        transactionReference:
          String(payload.transactionReference),
        payload,
        status: "received"
      });

      // Respond before doing external API verification
      res.sendStatus(200);

      // Process the saved event asynchronously
      const event = await KudaWebhookEvent.create({
        transactionReference:
          String(payload.transactionReference),
        payload,
        status: "received"
      });

      res.sendStatus(200);

      setImmediate(() => {
        processKudaEvent(event._id).catch(console.error);
      });

    } catch (error) {
      if (error.code === 11000) {
        return res.sendStatus(200);
      }

      console.error("Webhook receiving error:", error);

      if (!res.headersSent) {
        return res.sendStatus(500);
      }
    }
  }
);

export default router;