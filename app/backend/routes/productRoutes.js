
import express from "express";
import Product from "../models/Product.js";
import  { adminAuth } from "../middleware/adminAuth.js";
import { authenticate, requireCustomer} from "../middleware/authMiddleware.js";




const router = express.Router();






  //Escape special regex characters
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET: Search and filter products
router.get("/search", async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      minPrice,
      maxPrice
    } = req.query;

    const filter = {};

    // Search product name
    if (search.trim()) {
      filter.name = {
        $regex: escapeRegex(search.trim()),
        $options: "i"
      };
    }

    // Filter category
    if (category.trim()) {
      filter.category = {
        $regex: `^${escapeRegex(category.trim())}$`,
        $options: "i"
      };
    }

    // Validate prices
    const min = minPrice === undefined || minPrice === ""
      ? undefined : Number(minPrice);

    const max = maxPrice === undefined || maxPrice === ""
      ? undefined : Number(maxPrice);

    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid price value"
      });
    }

    if (min !== undefined && max !== undefined && min > max) {
      return res.status(400).json({
        success: false,
        message: "Minimum price cannot exceed maximum price"
      });
    }

    if (min !== undefined || max !== undefined) {
      filter.price = {};

      if (min !== undefined) filter.price.$gte = min;
      if (max !== undefined) filter.price.$lte = max;
    }

    const products = await Product.find(filter)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    console.error("Product search error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to search products"
    });
  }
});



// ADD PRODUCT - ADMIN ONLY
router.post("/", adminAuth, async (req, res) => {
  try {
    const {
      name,
      imageUrl,
      price,
      currency,
      category,
      description,
      priceRange,
      trialOrder,
      deliveryTime,
      supplyCapacity,
      stock,
    } = req.body;

    if (!name || price === undefined || !category) {
      return res.status(400).json({
        message: "Name, price and category are required",
      });
    }

    const product = await Product.create({
      name,
      imageUrl,
      price: Number(price),
      currency: currency || "USD",
      category,
      description,
      priceRange,
      trialOrder,
      deliveryTime,
      supplyCapacity,
      stock: Number(stock ?? 0),
    });

    res.status(201).json({
      success: true,
      message: "Product saved to ecommerce.shop",
      product,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// GET ALL PRODUCTS - PUBLIC
router.get("/", async (req, res) => {
  try {
    console.log("Database:",Product.db.name);
    console.log("Collection:",Product.collection.name);
    const count = await Product.countDocuments();

    const products = await Product.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      database: Product.db.name,
      collection: Product.collection.name,
      count, products,
      products,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET SINGLE PRODUCT
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json(product);

  } catch (error) {
    res.status(400).json({
      message: "Invalid product ID",
    });
  }
});

export default router;
