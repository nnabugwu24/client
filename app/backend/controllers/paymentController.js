
import crypto from "node:crypto";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";

export const initializePayment = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.product");

    if (!cart || !cart.items.length) {
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of cart.items) {
      const product = item.product;

      if (!product) {
        return res.status(400).json({
          message: "A product in your cart no longer exists",
        });
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > product.stock
      ) {
        return res.status(400).json({
          message: `Invalid stock for ${product.name}`,
        });
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          message: "Invalid product price",
        });
      }

      totalAmount += price * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        price,
        quantity: item.quantity,
      });
    }

    const amountKobo = Math.round(totalAmount * 100);

    if (!Number.isSafeInteger(amountKobo) || amountKobo < 1) {
      return res.status(400).json({
        message: "Invalid order amount",
      });
    }

    const reference = `ENCO-${crypto.randomUUID()}`;

    const order = await Order.create({
      user: req.user._id,
      email: req.user.email,
      items: orderItems,
      totalAmount,
      amountKobo,
      paymentReference: reference,
      paymentStatus: "pending",
    });

    const response = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: order.email,
          amount: amountKobo,
          currency: "NGN",
          reference,
          callback_url:
            `${process.env.FRONTEND_URL}/payment/callback`,
          metadata: {
            orderId: order._id.toString(),
          },
        }),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.status) {
      order.paymentStatus = "failed";
      await order.save();

      return res.status(502).json({
        message: "Unable to initialize Paystack payment",
      });
    }

    res.status(200).json({
      message: "Payment initialized",
      orderId: order._id,
      reference: result.data.reference,
      authorization_url: result.data.authorization_url,
    });

  } catch (error) {
    console.error("Payment initialization:", error);

    res.status(500).json({
      message: "Payment initialization failed",
    });
  }
};