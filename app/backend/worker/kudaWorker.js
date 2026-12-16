import KudaWebhookEvent from "../models/KudaWebhookEvent.js";
import { processKudaEvent } from "../routes/kudaWebhookRoutes.js";

let running = false;

export function startKudaWorker() {
  setInterval(async () => {
    if (running) return;

    running = true;

    try {
      const events = await KudaWebhookEvent.find({
        status: {
          $in: ["received", "failed", "unmatched"]
        }
      })
        .sort({ createdAt: 1 })
        .limit(10)
        .select("_id");

      for (const event of events) {
        await processKudaEvent(event._id);
      }

    } catch (error) {
      console.error("Kuda worker error:", error);
    } finally {
      running = false;
    }
  }, 30000);
}