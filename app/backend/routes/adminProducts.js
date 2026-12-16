
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

import Product from "../models/product.js";
import { adminAuth } from "../middleware/adminAuth.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(
  __dirname,
  "../public/images"
);

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname)
      .toLowerCase();

    cb(
      null,
      `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`
    );
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only images are allowed"));
    }
    cb(null, true);
  }
});

// CREATE PRODUCT
router.post(
  "/",
  adminAuth,
  upload.single("image"),
  async (req, res) => {
    try {
      const { name, price, category, description, stock } =
        req.body;

      if (!name || price === undefined || !category ||
          !req.file) {
        return res.status(400).json({
          message: "Name, price, category and image are required"
        });
      }

      const numericPrice = Number(price);
      const numericStock = Number(stock ?? 0);

      if (!Number.isFinite(numericPrice) ||
          numericPrice < 0 ||
          !Number.isInteger(numericStock) ||
          numericStock < 0) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({
          message: "Invalid price or stock"
        });
      }

      const product = await Product.create({
        name,
        price: numericPrice,
        category,
        description,
        stock: numericStock,
        imageUrl: `/images/${req.file.filename}`
      });

      res.status(201).json({
        message: "Product uploaded successfully",
        product
      });

    } catch (error) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      res.status(500).json({
        message: error.message
      });
    }
  }
);

// GET ALL PRODUCTS FOR ADMIN
router.get("/", adminAuth, async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1
    });

    res.json({ products });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// EDIT PRODUCT
router.put(
  "/:id",
  adminAuth,
  upload.single("image"),
  async (req, res) => {
    try {
      const product = await Product.findById(req.params.id);

      if (!product) {
        if (req.file) fs.unlinkSync(req.file.path);

        return res.status(404).json({
          message: "Product not found"
        });
      }

      const { name, price, category, description, stock } =
        req.body;

      if (price !== undefined) {
        const value = Number(price);
        if (!Number.isFinite(value) || value < 0) {
          if (req.file) fs.unlinkSync(req.file.path);
          return res.status(400).json({
            message: "Invalid price"
          });
        }
        product.price = value;
      }

      if (stock !== undefined) {
        const value = Number(stock);
        if (!Number.isInteger(value) || value < 0) {
          if (req.file) fs.unlinkSync(req.file.path);
          return res.status(400).json({
            message: "Invalid stock"
          });
        }
        product.stock = value;
      }

      if (name !== undefined) product.name = name;
      if (category !== undefined) product.category = category;
      if (description !== undefined) {
        product.description = description;
      }

      if (req.file) {
        const oldImage = product.imageUrl;

        product.imageUrl =
          `/images/${req.file.filename}`;

        // Delete the previous locally stored image
        if (oldImage?.startsWith("/images/")) {
          const oldPath = path.join(
            uploadDir,
            path.basename(oldImage)
          );

          if (fs.existsSync(oldPath)) {
            fs.unlinkSync(oldPath);
          }
        }
      }

      await product.save();

      res.json({
        message: "Product updated successfully",
        product
      });

    } catch (error) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      res.status(500).json({
        message: error.message
      });
    }
  }
);

// DELETE PRODUCT
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    if (product.imageUrl?.startsWith("/images/")) {
      const imagePath = path.join(
        uploadDir,
        path.basename(product.imageUrl)
      );

      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await product.deleteOne();

    res.json({
      message: "Product deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

export default router;