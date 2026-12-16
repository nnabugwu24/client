
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import MyOrdersPage from "../order/page.jsx";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function VerifyPayment() {
  const searchParams = useSearchParams();

  const [message, setMessage] = useState(
    "Verifying your payment..."
  );

  useEffect(() => {
    const reference = searchParams.get("reference");

    if (!reference) {
      setMessage("Payment reference not found.");
      return;
    }

    const verify = async () => {
      try {
        const response = await fetch(
          `${API}/api/orders/verify/${encodeURIComponent(reference)}`,
          {
            credentials: "include"
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        setMessage("Payment successful! Your order is confirmed.");

      } catch (error) {
        setMessage(
          error.message || "Unable to verify payment. Please contact support."
        );
      }
    };

    verify();
  }, [searchParams]);

  return (
    <main className="max-w-xl mx-auto p-8 text-center">
      <h1 className="text-3xl font-bold mb-5">
        Payment Status
      </h1>

      <p className="text-lg mb-6">{message}</p>

      <a
        href="/my-orders"
        className="inline-block bg-green-700 text-white px-6 py-3 rounded-lg"
      >
        View My Orders
      </a>
    </main>
  );
}