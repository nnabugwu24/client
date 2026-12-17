
"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../context/page.jsx";
import Cart from "../app/cart/page.jsx";

export default function CartIcon({ cartCount = 0}) {
  //const { cartCount } = useCart();//

  return (
    <Link
      href="/cart"
      className="relative flex items-center gap-2"
      aria-label={`Shopping cart with ${cartCount} items`}
    >
      <ShoppingCart
        size={28}
        className="text-white"
      />

      {cartCount > 0 && (
        <span className="absolute -top-2 -right-3 bg-red-600 text-white text-xs font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      )}
    </Link>
  );
}
