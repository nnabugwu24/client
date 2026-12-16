
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import MyOrdersPage  from "../order/page.jsx";

export default function PaymentCallback() {
  const searchParams = useSearchParams();

  const [status, setStatus] = useState("Verifying payment...");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const reference = searchParams.get("reference");

    if (!reference) {
      setStatus("Payment reference missing.");
      return;
    }

    let cancelled = false;

    async function verify() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/payments/verify/${encodeURIComponent(reference)}`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Payment verification failed");
        }

        if (!cancelled) {
          setSuccess(true);
          setStatus("Your payment was successful!");
        }

      } catch (error) {
        if (!cancelled) {
          setStatus(error.message);
        }
      }
    }

    verify();

    return () => {
      cancelled = true;
    };

  }, [searchParams]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">

      <h1 className="text-3xl font-bold mb-4">
        {success ? "Order Confirmed!" : "Payment Status"}
      </h1>

      <p className="text-lg">
        {status}
      </p>

      {success && (
        <a
          href="/products"
          className="mt-6 bg-green-700 text-white px-6 py-3 rounded-lg"
        >
          Continue Shopping
        </a>
      )}

    </main>
  );
}