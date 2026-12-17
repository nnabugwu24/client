
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CartPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");

  const loadCart = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/api/cart`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Please log in to view your cart."
            : "Unable to load your cart."
        );
      }

      const data = await response.json();

      console.log("MongoDB cart response:", data);

      const cartItems =
        data.items || 
        data.cart?.items ||
        data.data?.items ||
         [];
      setItems(cartItems);      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // Update quantity
  async function updateQuantity(productId, quantity) {
    if (quantity < 1) return;

    try {
      setUpdating(productId);
      setError("");

      const response = await fetch(
        `${API_URL}/api/cart/${productId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ quantity }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed");
      }

      await loadCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating("");
    }
  }

  // Remove product
  async function removeItem(productId) {
    try {
      setUpdating(productId);
      setError("");

      const response = await fetch(
        `${API_URL}/api/cart/${productId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Remove failed");
      }

      await loadCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating("");
    }
  }

  const total = items.reduce((sum, item) => {
    const price = Number(item.product?.price || 0);
    return sum + price * item.quantity;
  }, 0);

  if (loading) {
    return (
      <div className="p-10 text-center">
        Loading your shopping cart...
      </div>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">

      <h1 className="text-3xl font-bold mb-8">
        My Shopping Cart
      </h1>

      {error && (
        <p className="bg-red-100 text-red-700 p-3 rounded mb-5">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <div className="text-center py-16 border rounded-xl">
          <div className="text-5xl mb-4">🛒</div>

          <h2 className="text-xl font-bold">
            Your cart is empty
          </h2>

          <p className="text-gray-500 my-4">
            Start shopping at Enco Agro Store.
          </p>

          <Link
            href="/"
            className="inline-block bg-green-700 text-white px-6 py-3 rounded-lg"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-8">

          {/* CART PRODUCTS */}

          <div className="md:col-span-2 space-y-5">

            {items.map((item) => {
              const product = item.product;

              if (!product) return null;

              return (
                <div
                  key={product._id}
                  className="border rounded-xl p-4 flex flex-wrap gap-4 items-center"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-24 h-24 object-cover rounded-lg"
                  />

                  <div className="flex-1 min-w-32">
                    <h2 className="font-bold text-lg">
                      {product.name}
                    </h2>

                    <p className="text-green-700 font-semibold">
                      ₦{Number(product.price).toLocaleString()}
                    </p>

                    <div className="flex items-center gap-3 mt-3">

                      <button
                        disabled={
                          updating === product._id ||
                          item.quantity <= 1
                        }
                        onClick={() =>
                          updateQuantity(
                            product._id,
                            item.quantity - 1
                          )
                        }
                        className="border px-3 py-1 rounded disabled:opacity-40"
                      >
                        -
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        disabled={updating === product._id}
                        onClick={() =>
                          updateQuantity(
                            product._id,
                            item.quantity + 1
                          )
                        }
                        className="border px-3 py-1 rounded disabled:opacity-40"
                      >
                        +
                      </button>

                    </div>
                  </div>

                  <button
                    disabled={updating === product._id}
                    onClick={() => removeItem(product._id)}
                    className="text-red-600 font-semibold"
                  >
                    Remove
                  </button>

                  <p className="font-bold w-full text-right">
                    ₦{(
                      Number(product.price) * item.quantity
                    ).toLocaleString()}
                  </p>

                </div>
              );
            })}

          </div>

          {/* ORDER SUMMARY */}

          <div className="border rounded-xl p-6 h-fit">

            <h2 className="text-xl font-bold mb-5">
              Order Summary
            </h2>

            <div className="flex justify-between mb-4">
              <span>Products</span>
              <span>{items.length}</span>
            </div>

            <div className="border-t pt-4 flex justify-between font-bold text-xl">
              <span>Total</span>
              <span className="text-green-700">
                ₦{total.toLocaleString()}
              </span>
            </div>

            <Link
              href="/checkout"
              className="block text-center bg-green-700 text-white py-3 rounded-lg mt-6 hover:bg-green-800"
            >
              Proceed to Checkout
            </Link>

            <Link
              href="/"
              className="block text-center mt-4 text-green-700"
            >
              Continue Shopping
            </Link>

          </div>

        </div>
      )}

    </main>
  );
}
