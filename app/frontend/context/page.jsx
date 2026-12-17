
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import Cart from "../app/cart/page.jsx";

const CartContext = createContext(null);

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api";

export function CartProvider({ children }) {
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // GET CART QUANTITY FROM MONGODB
  const refreshCart = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/cart`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          setCartCount(0);
          return;
        }

        console.log("Unable to fetch cart");
      }

      const data = await response.json();

      setCartCount(
        data.cartCount ??
        (data.cart?.items || []).reduce(
          (total, item) => total + item.quantity,
          0
        )
      );

    } catch (error) {
      console.log("Cart error:", error);
    }
  }, []);

  // ADD PRODUCT TO MONGODB CART
  const addToCart = async (productId, quantity = 1) => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/cart/add`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        credentials: "include",

        body: JSON.stringify({
          productId,
          quantity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add product");
      }

      // Update actual quantity returned by backend
      setCartCount(data.cartCount);

      return data;

    } catch (error) {
      console.log(error);
      throw error;

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  return (
    <CartContext.Provider
      value={{
        cartCount,
        loading,
        addToCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}
