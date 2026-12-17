
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";

export const verifyPayment = async (req, res) => {
  try {
    const { reference } = req.params;

    const order = await Order.findOne({
      paymentReference: reference,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    // A customer can only verify their own order.
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Unauthorized",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.json({
        success: true,
        message: "Payment already verified",
        orderId: order._id,
      });
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const result = await response.json();

    if (!response.ok || !result.status) {
      return res.status(502).json({
        message: "Unable to verify payment with Paystack",
      });
    }

    const payment = result.data;

    const verified =
      payment.status === "success" &&
      payment.reference === order.paymentReference &&
      payment.amount === order.amountKobo &&
      payment.currency === "USD";

    if (!verified) {
      return res.status(400).json({
        success: false,
        message: "Payment not successful or amount mismatch",
      });
    }

    order.paymentStatus = "paid";
    order.orderStatus = "processing";

    await order.save();

    // Clear the cart only after successful verification.
    await Cart.deleteOne({
      user: order.user,
    });

    return res.json({
      success: true,
      message: "Payment verified successfully",
      orderId: order._id,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
    });

  } catch (error) {
    console.error("Payment verification:", error);

    res.status(500).json({
      message: "Payment verification failed",
    });
  }
};