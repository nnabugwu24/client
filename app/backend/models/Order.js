
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    email: {
      type: String,
      required: true,
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true
        },
        name: { type: String, required: true },
        imageUrl: String,
        price: { type: Number, required: true },
        quantity: { type: Number, required: true }
      }
    ],

    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, required: true }
    },

    totalAmount: {
      type: Number,
      required: true
    },
    amountKobo: {
      type: Number,
      required: true,
    },

    currency: {
      type: String,
      default: ["NGN", "USD"]
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending"
    },

    paymentReference: {
      type: String,
      unique: true,
      sparse: true
    },

    orderStatus: {
      type: String,
      enum:[
        "pending",
        "processing",
        "shipped",
        "delivered",
        "cancelled"
      ],
      default: "pending"
    },

    stockDeducted: {
      type: Boolean,
      default: false
    },

    payment: {
      method: {
        type: String,
        default: "kuda_transfer"
      },

      status: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending"
      },

      paymentReference: {
        type: String,
        unique: true,
        sparse: true
      },

      transactionReference: {
        type: String,
        default: null
      },

      paidAt: {
        type: Date,
        default: null
      }
    }
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema,"orders");



