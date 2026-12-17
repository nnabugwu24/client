
import express from "express";
import mongoose from "mongoose";

import Cart from "../models/Cart.js";
import product from "../models/product.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET CUSTOMER CART
router.get("/", authenticate, async (req, res) => {
  try {
    console.log("Logged-in customer:", req.user._id);
    let cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.product");

    console.log("Cart retrieved from MongoDB:", cart)

    if (!cart) {
      return res.json({ items: [] });
    }

    res.json(cart);
  } catch (error) {
      ``
    res.status(500).json({
      message: "Failed to load cart",
      error: error.message,
    });
  }
});

// ADD PRODUCT TO CART
//router.post("/add", authenticate, async (req, res) => {
 // try {
  //  const { productId, quantity = 1 } = req.body;

   // if (
   //   !mongoose.Types.ObjectId.isValid(productId) ||
    //  !Number.isInteger(Number(quantity)) ||
    //  Number(quantity) < 1
   // ) {
     // return res.status(400).json({
     //   message: "Invalid product or quantity",
     // });
    //}

    //const product = await Product.findById(productId);

    //if (!product) {
     // return res.status(404).json({
     //   message: "Product not found",
     // });
    //}

    //const cart = await Cart.findOneAndUpdate(
   //   { user: req.user._id },
    //  { $setOnInsert: { user: req.user._id, items: [] } },
    //  { new: true, upsert: true }
    //);

   // const existingItem = cart.items.find(
     // (item) => String(item.product) === String(productId)
    //);

    //const newQuantity =
     // (existingItem?.quantity || 0) + Number(quantity);

    //if (
     // product.stock != null &&
     // newQuantity > product.stock
    //) {
     // return res.status(400).json({
      //  message: "Not enough product stock available",
      //});
    //}

    //if (existingItem) {
     // existingItem.quantity = newQuantity;
    //} else {
     // cart.items.push({
       // product: productId,
       // quantity: Number(quantity),
      //});
    //}

    //await cart.save();
    //await cart.populate("items.product");

    //res.status(200).json({
     // success: true,
      //message: "Product added to cart",
     // cart,
   // });
  //} catch (error) {
    //res.status(500).json({
    //  message: "Could not add product",
     // error: error.message,
    //});
  //}
//});


router.post("/add", authenticate, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    // Verify customer authentication
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        message: "Please log in first",
      });
    }

    // Validate product ID
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const qty = Number(quantity);

    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({
        message: "Invalid quantity",
      });
    }

    // Find product
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Find or create customer cart
    let cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: [],
      });
    }

    // Check existing product
    const existingItem = cart.items.find(
      (item) =>
        item.product.toString() === productId.toString()
    );

    const newQuantity =
      (existingItem?.quantity || 0) + qty;

    if (
      product.stock != null &&
      newQuantity > product.stock
    ) {
      return res.status(400).json({
        message: "Insufficient product stock",
      });
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        product: product._id,
        quantity: qty,
      });
    }

    // SAVE TO MONGODB
    await cart.save();

    // Retrieve saved cart
    await cart.populate("items.product");

    console.log("CART SAVED:", {
      user: cart.user,
      items: cart.items,
    });

    return res.status(200).json({
      success: true,
      message: "Product saved to MongoDB cart",
      items: cart.items,
    });

  } catch (error) {
    console.error("ADD TO CART ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save cart",
      error: error.message,
    });
  }
});

// UPDATE PRODUCT QUANTITY
router.patch("/:productId", authenticate, async (req, res) => {
  try {
    const { productId } = req.params;
    const quantity = Number(req.body.quantity);

    if (
      !mongoose.Types.ObjectId.isValid(productId) ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        message: "Invalid quantity or product ID",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const item = cart.items.find(
      (item) => String(item.product) === productId
    );

    if (!item) {
      return res.status(404).json({
        message: "Product not found in cart",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product no longer exists",
      });
    }

    if (product.stock != null && quantity > product.stock) {
      return res.status(400).json({
        message: "Not enough stock available",
      });
    }

    item.quantity = quantity;

    await cart.save();
    await cart.populate("items.product");

    res.json({
      success: true,
      cart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Quantity update failed",
      error: error.message,
    });
  }
});

// REMOVE PRODUCT FROM CART
router.delete("/:productId", authenticate, async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    cart.items = cart.items.filter(
      (item) => String(item.product) !== productId
    );

    await cart.save();
    await cart.populate("items.product");

    res.json({
      success: true,
      message: "Product removed",
      cart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not remove product",
      error: error.message,
    });
  }
});

export default router;
