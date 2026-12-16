
import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import { authenticate,requireCustomer } from "../middleware/authMiddleware.js";

// GET CUSTOMER CART
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.product");

    const items = (cart?.items || []).filter(
      item => item.product
    );

    const cartCount = items.reduce(
      (total, item) => total + item.quantity,
      0
    );

    res.status(200).json({
      success: true,
      items,
      cartCount,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// ADD PRODUCT TO CART
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (
      !mongoose.isValidObjectId(productId) ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        message: "Invalid product ID or quantity",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    let cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      item => item.product.toString() === productId
    );

    const newQuantity =
      (existingItem?.quantity || 0) + quantity;

    if (newQuantity > product.stock) {
      return res.status(400).json({
        message: "Not enough stock available",
      });
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        product: product._id,
        quantity,
      });
    }

    await cart.save();

    const populatedCart = await Cart.findById(cart._id)
      .populate("items.product");

    const cartCount = populatedCart.items.reduce(
      (total, item) => total + item.quantity,
      0
    );

    res.status(200).json({
      success: true,
      message: "Product added successfully",
      cartCount,
      cart: populatedCart,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
