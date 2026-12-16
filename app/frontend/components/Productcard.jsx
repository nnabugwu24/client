"use client";

import Image from "next/image";
import { apiFetch } from "../../lib/api.jsx";

export default function Productcard({ product }) {
  const products = Array.isArray(product) ? product : [product];

  async function addToCart(product) {
    try {
      await apiFetch("/cart/add", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId: product._id, quantity: 1 }),
      });
      alert("Product added to cart");
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  }

  return (
    <div className="overflow-hidden rounded-lg border shadow-sm">

      <p className="mb-2 text-2xl text-gray-600">{product.category}</p>
      <img
        src={product.imageUrl}
        alt={product.name}
        className="h-52 w-full object-cover"
      />
      <div className="p-4">
        <p className="text-lg font-bold text-gray-400"> {product.name}</p>
        <p className="mt-2 text-xl text-gray-600">{product.details}</p>
        <p className="mt-2 text-xl text-green-400">{product.description}</p>
        <p className="mt-2 text-2xl text-blue-500">{product.specs}</p>

      </div>

      <button
        type="button"
        onClick={() => addToCart(item)}
        disabled={product.stock < 1}

        className="mt-5 rounded-lg bg-green-700 px-4 py-2 font-bold text-white disabled:opacity-50"
      >
        Add to Cart
      </button>


    </div>
  );
}

