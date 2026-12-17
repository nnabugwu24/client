
import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    transactionReference: {
      type: String,
      required: true,
      unique: true
    },

    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },

    status: {
      type: String,
      enum: [
        "received",
        "processing",
        "processed",
        "unmatched",
        "failed",
        "ignored"
      ],
      default: "received"
    },
    attempts: {
      type: Number,
      default: 0,
      status: { $in: ["received", "failed", "unmatched"] },
      attempts: { $lt: 10 }

    },

    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order"
    },

    error: String,

    processedAt: Date
  },
  { timestamps: true }
);

export default mongoose.model(
  "KudaWebhookEvent",
  schema
);
