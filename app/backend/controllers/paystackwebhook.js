
import crypto from "node:crypto";
import Order from "../models/Order.js";
import { fulfillOrder } from "./orderController.js";

export const paystackWebhook = async (req, res) => {
  const rawBody = req.body;

  const signature = req.get("paystack-signature");
  const legacySignature = req.get("x-paystack-signature");

  let valid = false;

  // Current Paystack webhook signing secret
  if (signature && process.env.PAYSTACK_WEBHOOK_SECRET) {
    const parts = signature.split(",");

    const timestamp = parts
      .find(part => part.startsWith("t="))
      ?.slice(2);

    const signatures = parts
      .filter(part => part.startsWith("v1="))
      .map(part => part.slice(3));

    const time = Number(timestamp);

    if (
      Number.isFinite(time) &&
      Math.abs(Date.now() / 1000 - time) <= 300
    ) {
      const expected = crypto
        .createHmac("sha512", process.env.PAYSTACK_WEBHOOK_SECRET)
        .update(`${timestamp}.`)
        .update(rawBody)
        .digest("hex");

      valid = signatures.some(candidate =>
        /^[a-f0-9]{128}$/i.test(candidate) &&
        crypto.timingSafeEqual(
          Buffer.from(candidate, "hex"),
          Buffer.from(expected, "hex")
        )
      );
    }
  }

  // Legacy Paystack signature during migration
  if (!signature && legacySignature) {
    const expected = crypto
      .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
      .update(rawBody)
      .digest("hex");

    valid =
      /^[a-f0-9]{128}$/i.test(legacySignature) &&
      crypto.timingSafeEqual(
        Buffer.from(legacySignature, "hex"),
        Buffer.from(expected, "hex")
      );
  }

  if (!valid) {
    return res.status(401).send("Invalid signature");
  }

  let event;

  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return res.status(400).send("Invalid JSON");
  }

  // Acknowledge genuine webhook quickly
  res.sendStatus(200);

  if (event.event !== "charge.success") return;

  try {
    const payment = event.data;

    const order = await Order.findOne({
      paymentReference: payment.reference
    });

    if (!order || order.paymentStatus === "paid") return;

    if (
      payment.status !== "success" ||
      payment.amount !== order.totalAmount * 100 ||
      payment.currency !== order.currency
    ) {
      return;
    }

    await fulfillOrder(order._id);

  } catch (error) {
    console.error("Paystack webhook processing error:", error);
  }
};




