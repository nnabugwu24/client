import express from "express";
import "dotenv/config";
import cors from "cors"
import cookieParser from "cookie-parser";
import helmet from "helmet"
import path from "path"
import { fileURLToPath } from "url"


import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import { paystackWebhook } from "./controllers/paystackWebhook.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import kudaPayment from "./routes/kudaPaymentRoutes.js";
import kudaWebhook from "./routes/kudaWebhookRoutes.js";
import { startKudaWorker } from "./worker/kudaWorker.js";
import adminProducts from "./routes/adminProducts.js";





const app = express();
const _filename = fileURLToPath(import.meta.url);
const _dirname = path.dirname(_filename);
app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));

app.post(
  "/api/paystack/webhook",
  express.raw({ type: "application/json" }),
  paystackWebhook
);



app.use(
  "/images",
  express.static(path.join(_dirname, "public/images"))
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({extended: true }));

app.get("/api/health", (req, res) => {
    res.status(200).json({ message: "Server is running" });
});
app.get("/api/product", (req, res) =>{
    res.json({
        success: true,
        message: "Product API is working"

    });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);


app.use("/api/payments/kuda", kudaPayment);

app.use("/api/webhooks", kudaWebhook);
app.use(cookieParser());

app.use("/images", express.static("public/images"));

app.use("/api/admin/products", adminProducts);


const PORT = process.env.PORT || 5000;


await connectDB();

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);

    startKudaWorker();
})


