
import mongoose from "mongoose";
import axios from "axios";
import crypto from "node:crypto";

import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/product.js";
import User from "../models/User.js";

// CREATE ORDER AND INITIALIZE PAYMENT
export const createOrder = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      fullName,
      phone,
      address,
      city,
      state,
      country
    } = req.body;

    if (!fullName || !phone || !address ||
        !city || !state || !country) {
      return res.status(400).json({
        message: "Complete all delivery details"
      });
    }

    const cart = await Cart.findOne({ user: userId });

    if (!cart || !cart.items?.length) {
      return res.status(400).json({
        message: "Your cart is empty"
      });
    }

    const user = await User.findById(userId);

    if (!user?.email) {
      return res.status(400).json({
        message: "Customer email not found"
      });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const productId = item.product?._id || item.product;

      const product = await Product.findById(productId);

      if (!product) {
        return res.status(404).json({
          message: "Product not found"
        });
      }

      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          message: "Invalid quantity"
        });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          message: `${product.name} has insufficient stock`
        });
      }

      totalAmount += product.price * quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        imageUrl: product.imageUrl,
        price: product.price,
        quantity
      });
    }

    if (!Number.isSafeInteger(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({
        message: "Invalid order amount"
      });
    }

    const order = await Order.create({
      user: userId,
      items: orderItems,
      shippingAddress: {
        fullName,
        phone,
        address,
        city,
        state,
        country
      },
      totalAmount
    });

    const reference = `ENCO-${order._id}-${crypto.randomBytes(8).toString("hex")}`;

    order.paymentReference = reference;
    await order.save();

    const payment = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      {
        email: user.email,
        amount: totalAmount * 100,
        currency: "NGN",
        reference,
        callback_url:
          `${process.env.FRONTEND_URL}/checkout/verify`
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    res.status(201).json({
      success: true,
      orderId: order._id,
      authorization_url: payment.data.data.authorization_url,
      reference
    });

  } catch (error) {
    console.error("Order error:", error.response?.data || error.message);

    res.status(500).json({
      message: "Unable to create order or initialize payment"
    });
  }
};

// VERIFY PAYMENT
export const verifyPayment = async (req, res) => {
  try {
    const { reference } = req.params;

    const order = await Order.findOne({
      paymentReference: reference
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (order.paymentStatus === "paid") {
      return res.json({
        success: true,
        message: "Payment already confirmed",
        order
      });
    }

    const result = await axios.get(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
        }
      }
    );

    const payment = result.data.data;

    if (
      payment.status !== "success" ||
      payment.amount !== order.totalAmount * 100 ||
      payment.currency !== order.currency ||
      payment.reference !== reference
    ) {
      return res.status(400).json({
        message: "Payment could not be verified"
      });
    }

    await fulfillOrder(order._id);

    const updatedOrder = await Order.findById(order._id);

    res.json({
      success: true,
      message: "Payment verified successfully",
      order: updatedOrder
    });

  } catch (error) {
    console.error("Payment verification:", error.message);

    res.status(500).json({
      message: "Payment verification failed"
    });
  }
};

// CONFIRM PAYMENT AND DEDUCT STOCK ONCE
export const fulfillOrder = async (orderId) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);

      if (!order) throw new Error("Order not found");

      if (order.paymentStatus === "paid") return;

      for (const item of order.items) {
        const updated = await Product.updateOne(
          {
            _id: item.product,
            stock: { $gte: item.quantity }
          },
          {
            $inc: { stock: -item.quantity }
          },
          { session }
        );

        if (updated.modifiedCount !== 1) {
          throw new Error(
            `Insufficient stock for ${item.name}`
          );
        }
      }

      order.paymentStatus = "paid";
      order.stockDeducted = true;
      order.orderStatus = "processing";

      await order.save({ session });

      await Cart.deleteOne(
        { user: order.user },
        { session }
      );
    });
  } finally {
    await session.endSession();
  }
};

// CUSTOMER ORDER HISTORY
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      orders
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// ADMIN: GET ALL ORDERS
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      orders
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// ADMIN: UPDATE ORDER STATUS
export const updateOrderStatus = async (req, res) => {
  try {
    const allowed = [
      "processing",
      "shipped",
      "delivered",
      "cancelled"
    ];

    const { status } = req.body;

    if (!allowed.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status"
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (order.paymentStatus !== "paid") {
      return res.status(400).json({
        message: "Only paid orders can be fulfilled"
      });
    }

    if (
      ["delivered", "cancelled"].includes(order.orderStatus)
    ) {
      return res.status(400).json({
        message: "This order can no longer be updated"
      });
    }

    if (status === "cancelled") {
      return res.status(400).json({
        message: "Use the refund and restocking process to cancel a paid order"
      });
    }

    order.orderStatus = status;
    await order.save();

    res.json({
      success: true,
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};